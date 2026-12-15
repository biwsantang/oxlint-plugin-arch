import { describe, it } from 'vitest'
import { boundariesArchitecture } from '../../../src/rules/boundaries/boundaries-architecture.ts'
import { testerRun } from '../../utils/tester.utils.ts'

describe('arch/boundaries-architecture', () => {
  it.each([
    {
      name: 'flags the old Action entry importing a concrete provider under an alias',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "import { commentEffect as postComment } from '../adapters/outbound/github/PullRequestComments.js'",
      errors: ['role'],
    },
    {
      name: 'permits the same import from a layer file',
      filename: 'tools/publisher/src/infrastructure/publisher.layer.ts',
      code: "import { commentEffect } from '../adapters/outbound/github/PullRequestComments.js'",
    },
    {
      name: 'permits the Action entry to import its layer',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "import { actionLayer } from './publisher.layer.js'",
    },
    {
      name: 'flags the old CLI command importing a checkout-private failure',
      filename: 'apps/worker/src/adapters/inbound/terminal/ClaimUpdateCommand.ts',
      code: "import { unwrapSaveFailure } from '../../outbound/checkout/save.errors.js'",
      errors: ['role'],
    },
    {
      name: 'matches a TypeScript file suffix behind a JavaScript specifier',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      files: { 'packages/engine/src/wiki-read.service.ts': 'export const read = 1' },
      code: "export { read } from '../../../../packages/engine/src/wiki-read.service.js'",
      errors: ['workspace', 'role'],
    },
    {
      name: 'does not substitute a TypeScript suffix when the JavaScript file exists',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      files: {
        'packages/engine/src/wiki-read.service.js': 'export const read = 1',
        'packages/engine/src/wiki-read.service.ts': 'export const read = 1',
      },
      code: "export { read } from '../../../../packages/engine/src/wiki-read.service.js'",
      errors: ['workspace'],
    },
    {
      name: 'recognizes a type re-export under a role',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "export type { Provider } from '../adapters/outbound/github/provider.js'",
      errors: ['role'],
    },
    {
      name: 'recognizes a TypeScript import type',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "type Provider = import('../adapters/outbound/github/provider.js').Provider",
      errors: ['role'],
    },
    {
      name: 'recognizes TypeScript import assignments',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "import Provider = require('../adapters/outbound/github/provider.js')",
      errors: ['role'],
    },
    {
      name: 'recognizes literal dynamic imports',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "export const get = () => import('../adapters/outbound/github/provider.js')",
      errors: ['role'],
    },
    {
      name: 'ignores bare package exports, nonmatching paths and computed imports',
      filename: 'tools/publisher/src/infrastructure/main.ts',
      code: "import '@example/engine/read'; import '../adapters/outbound-tools/provider.js'; export const get = (path: string) => import(path)",
    },
    {
      name: 'allows one white-box test',
      filename: 'apps/worker/src/tests/evidence.test.ts',
      code: "import '../../../../packages/engine/src/wiki-read.service.ts'",
    },
    {
      name: 'does not exempt other tests',
      filename: 'apps/worker/src/tests/other.test.ts',
      code: "import '../../../../packages/engine/src/wiki-read.service.ts'",
      errors: ['workspace'],
    },
  ])('$name', (row) => testerRun(boundariesArchitecture, {
    ...row,
    files: { ...row.files },
    options: {
      level: 'error',
      architecture: {
        root: '<root>',
        workspaces: {
          action: { root: 'tools/publisher', source: 'src' },
          cli: { root: 'apps/worker', source: 'src' },
          core: { root: 'packages/engine', source: 'src' },
        },
        scopes: [
          { workspace: 'action', role: 'entrypoint', files: ['infrastructure/main.ts'] },
          { workspace: 'action', role: 'outbound', files: ['adapters/outbound/**'] },
          { workspace: 'cli', role: 'outbound', files: ['adapters/outbound/**'] },
          { workspace: 'cli', role: 'inbound', files: ['adapters/inbound/**'] },
          { workspace: 'core', role: 'service', files: ['**/*.service.ts'] },
        ],
        rules: [
          { id: 'package-exports', rule: 'boundaries-workspaces', level: 'error', from: {} },
          { id: 'package-exports', rule: 'boundaries-workspaces', level: 'off', from: { workspace: 'cli', files: ['tests/evidence.test.ts'] } },
          { id: 'entry-provider', rule: 'no-import-from-role', level: 'error', from: { role: 'entrypoint' }, options: { target: 'outbound' } },
          { id: 'entry-service', rule: 'no-import-from-role', level: 'error', from: { role: 'entrypoint' }, options: { target: 'service' } },
          { id: 'inbound-provider', rule: 'no-import-from-role', level: 'error', from: { role: 'inbound' }, options: { target: 'outbound' } },
        ],
      },
    },
  }))
})
