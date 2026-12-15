import { eslintCompatPlugin } from '@oxlint/plugins'
import { fileURLToPath } from 'node:url'
import { boundariesArchitecture } from '../rules/boundaries/boundaries-architecture.ts'
import { architectureResolver } from '../utils/architecture.utils.ts'
import type { ArchitectureOptions } from '../types/architecture.types.ts'
import type { OxlintConfig } from 'oxlint'

export type { ArchitectureOptions, ArchitecturePolicy, ArchitectureScope } from '../types/architecture.types.ts'

export default eslintCompatPlugin({
  meta: { name: 'arch-policy' },
  rules: { boundaries: boundariesArchitecture, 'boundaries-warn': boundariesArchitecture },
})

export function defineArchitecture(input: ArchitectureOptions) {
  const architecture = structuredClone(input)
  const resolver = architectureResolver(architecture)
  const rules: NonNullable<OxlintConfig['rules']> = {}
  const levels = new Set(architecture.rules?.map(({ level }) => level))

  if (levels.has('error')) {
    rules['arch-policy/boundaries'] = ['error', { architecture, level: 'error' }]
  }

  if (levels.has('warn')) {
    rules['arch-policy/boundaries-warn'] = ['warn', { architecture, level: 'warn' }]
  }

  const jsPlugins = Object.keys(rules).length ? [{ name: 'arch-policy', specifier: fileURLToPath(import.meta.url) }] : []

  return {
    oxlint: { jsPlugins, rules },
    explainArchitecture(filename: string) {
      const file = resolver.file(filename)

      return structuredClone({ ...file, policies: resolver.policies(file) })
    },
  }
}
