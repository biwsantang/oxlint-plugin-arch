import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { defineArchitecture } from '../../src/preset/preset-architecture.ts'
import type { ArchitectureOptions } from '../../src/preset/preset-architecture.ts'

const workspaceWithUnknownKey = { root: 'workspace', detection: true }

describe('defineArchitecture', () => {
  it.each([
    { cli: 'apps/cli', core: 'packages/core', action: 'apps/action' },
    { cli: 'apps/worker', core: 'packages/engine', action: 'tools/publisher' },
  ])('explains the same roles at $cli, $core and $action', ({ cli, core, action }) => {
    const project = defineArchitecture({
      root: import.meta.dirname,
      workspaces: {
        cli: { root: cli, source: 'src' },
        action: { root: action, source: 'src' },
        core: { root: core, source: '.' },
        fixtures: { root: `${core}/fixtures`, source: '.' },
        package: { root: `${core}/release` },
      },
      scopes: [
        { role: 'composition', workspace: 'cli', files: ['**/*.layer.ts'], exclude: ['tests/**'] },
        { role: 'composition', workspace: 'action', files: ['**/*.layer.ts'] },
        { role: 'entry', workspace: 'cli', files: ['main.layer.ts'] },
        { role: 'entry', workspace: 'action', files: ['main.layer.ts'] },
        { role: 'service', workspace: 'core', files: ['**/*.service.ts'] },
      ],
      rules: [
        { id: 'exports', rule: 'boundaries-workspaces', level: 'off', from: { workspace: 'cli', files: ['main.layer.ts'] } },
        { id: 'exports', rule: 'boundaries-workspaces', level: 'warn', from: { role: 'composition' } },
        { id: 'exports', rule: 'boundaries-workspaces', level: 'error', from: {} },
        { id: 'prevent-service', rule: 'no-import-from-role', level: 'warn', from: { role: 'entry' }, options: { target: 'service' } },
      ],
    })

    expect(project.explainArchitecture(`${cli}/src/main.layer.ts`)).toMatchObject({
      workspace: 'cli',
      scopes: [{ role: 'composition', index: 0 }, { role: 'entry', index: 2 }],
      policies: [{ id: 'exports', level: 'off', index: 0 }, { id: 'prevent-service', level: 'warn', index: 3 }],
    })
    expect(project.explainArchitecture(`${action}/src/main.layer.ts`).policies).toMatchObject([
      { id: 'exports', level: 'warn', index: 1 },
      { id: 'prevent-service', level: 'warn', index: 3 },
    ])
    expect(project.explainArchitecture(`${cli}/src/tests/fake.layer.ts`).scopes).toEqual([])
    expect(project.explainArchitecture(`${core}/future/reading.service.ts`).scopes).toMatchObject([{ role: 'service' }])
    expect(project.explainArchitecture(`${core}/fixtures/sample.service.ts`)).toMatchObject({ workspace: 'fixtures', scopes: [] })
    expect(project.explainArchitecture(`${core}/release/index.ts`)).toMatchObject({ workspace: 'package', policies: [] })
    expect(project.explainArchitecture('scripts/build.ts').policies).toEqual([])
  })

  it.each<{ options: Partial<ArchitectureOptions>; message: RegExp }>([
    { options: { workspaces: { a: { root: '../outside' } } }, message: /relative POSIX path/ },
    { options: { workspaces: { a: { root: 'workspace' }, b: { root: 'workspace' } } }, message: /Duplicate workspace root/ },
    { options: { workspaces: { a: workspaceWithUnknownKey } }, message: /Unknown workspace a key/ },
    { options: { scopes: [{ workspace: 'a', role: 'foo', files: ['**/*.[jt]s'] }] }, message: /relative POSIX file glob/ },
    { options: { rules: [{ id: 'foo', rule: 'boundaries-workspaces', level: 'error', from: { role: 'missing' } }] }, message: /unknown role/ },
  ])('rejects invalid configuration: $message', ({ message, options }) => {
    expect(() => defineArchitecture({
      root: import.meta.dirname,
      workspaces: { a: { root: 'workspace', source: 'src' } },
      ...options,
    })).toThrow(message)
  })

  it('runs the winning policy and its explained severity in Oxlint', () => {
    const root = mkdtempSync(join(tmpdir(), 'arch-policy-'))

    const project = defineArchitecture({
      root,
      workspaces: {
        worker: { root: 'tools/worker', source: 'src' },
        engine: { root: 'packages/engine', source: 'src' },
      },
      scopes: [
        { role: 'service', workspace: 'engine', files: ['**/*.service.ts'] },
      ],
      rules: [
        { id: 'exports', rule: 'boundaries-workspaces', level: 'error', from: {} },
        { id: 'exports', rule: 'boundaries-workspaces', level: 'off', from: { workspace: 'worker', files: ['exception.ts'] } },
        { id: 'service-import', rule: 'no-import-from-role', level: 'warn', from: { workspace: 'worker' }, options: { target: 'service' } },
      ],
    })

    try {
      for (const file of ['tools/worker/src/main.ts', 'tools/worker/src/exception.ts']) {
        mkdirSync(join(root, dirname(file)), { recursive: true })
        writeFileSync(join(root, file), "import '../../../packages/engine/src/reader.service.ts'\n")
      }

      writeFileSync(join(root, 'config.json'), JSON.stringify({
        ...project.oxlint,
        categories: { correctness: 'off' },
        jsPlugins: [{ name: 'arch-policy', specifier: resolve(import.meta.dirname, '../../dist/preset/preset-architecture.js') }],
      }))

      const run = spawnSync(
        process.execPath,
        [resolve(import.meta.dirname, '../../node_modules/oxlint/bin/oxlint'), '-c', 'config.json', '--format=json', 'tools/worker/src'],
        { cwd: root, encoding: 'utf8' },
      )

      expect([run.status, run.stderr]).toEqual([1, ''])
      expect(run.stdout).toContain('"severity": "error"')
      expect(run.stdout).toContain('"severity": "warning"')
      expect(run.stdout.match(/\[exports\]/g)).toHaveLength(1)
      expect(run.stdout.match(/\[service-import\]/g)).toHaveLength(2)
      expect(project.explainArchitecture('tools/worker/src/exception.ts').policies).toMatchObject([
        { id: 'exports', level: 'off' },
        { id: 'service-import', level: 'warn' },
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
