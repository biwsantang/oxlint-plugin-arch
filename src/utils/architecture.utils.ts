import { existsSync, realpathSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { optionsGlob } from './options.utils.ts'
import type * as ArchitectureTypes from '../types/architecture.types.ts'

class ArchitectureError extends Error {}

function architectureKeys(value: object, keys: string[], label: string): void {
  for (const key of Object.keys(value)) {
    if (!keys.includes(key)) {
      throw new ArchitectureError(`Unknown ${label} key: ${key}.`)
    }
  }
}

function architectureId(value: string, label: string): void {
  if (!/^[a-z][a-z0-9-]*$/.test(value)) {
    throw new ArchitectureError(`Invalid ${label}: ${value}. Use a lowercase ID such as wiki-reader.`)
  }
}

function architecturePath(path: string, label: string, glob = false): void {
  const invalid = path.split('/').some((segment) => !segment || segment === '.' || segment === '..')
  const badGlob = !glob ? /[*?]/.test(path) : path.split('/').some((segment) => segment.includes('**') && segment !== '**')

  if ((path !== '.' && invalid) || /[\\:{}[\]!]/.test(path) || path.split('').some((char) => char < ' ') || badGlob) {
    throw new ArchitectureError(`Invalid ${label}: ${path}. Use a relative POSIX ${glob ? 'file glob' : 'path'}.`)
  }
}

function architectureContains(root: string, file: string): boolean {
  return file === root || file.startsWith(root.endsWith(sep) ? root : `${root}${sep}`)
}

function architectureFiles({ files, exclude }: ArchitectureTypes.ArchitectureFiles) {
  const include = files?.map((pattern) => {
    architecturePath(pattern, 'files pattern', true)

    return optionsGlob(pattern)
  })

  const omit = exclude?.map((pattern) => {
    architecturePath(pattern, 'exclude pattern', true)

    return optionsGlob(pattern)
  })

  return (file: string) => (!include || include.some((pattern) => pattern.test(file))) && !omit?.some((pattern) => pattern.test(file))
}

function architectureTier(selector: ArchitectureTypes.ArchitectureSelector): number {
  if (selector.files || selector.exclude) {
    return 2
  }

  return selector.role ? 1 : 0
}

function architecturePolicyOptions(id: string, rule: string, options: { target: string } | undefined, roles: Set<string>): void {
  if (rule === 'no-import-from-role') {
    if (!options || !roles.has(options.target)) {
      throw new ArchitectureError(`Policy ${id} needs an existing target role.`)
    }

    architectureKeys(options, ['target'], `policy ${id} options`)
  } else if (rule !== 'boundaries-workspaces' || options !== undefined) {
    throw new ArchitectureError(`Invalid rule or options for policy ${id}: ${rule}.`)
  }
}

export function architectureResolver({ root, workspaces, scopes = [], rules = [], ...extra }: ArchitectureTypes.ArchitectureOptions) {
  architectureKeys(extra, [], 'architecture')

  if (!isAbsolute(root)) {
    throw new ArchitectureError('Architecture root must be an absolute path.')
  }

  const base = resolve(root)
  const physicalRoot = existsSync(base) ? realpathSync.native(base) : base
  const roots = new Set<string>()

  const units = Object.entries(workspaces).map(([id, workspace]) => {
    architectureId(id, 'workspace ID')
    architectureKeys(workspace, ['root', 'source'], `workspace ${id}`)
    architecturePath(workspace.root, `workspace ${id} root`)
    const directory = resolve(base, workspace.root)

    if (roots.has(directory)) {
      throw new ArchitectureError(`Duplicate workspace root: ${workspace.root}.`)
    }

    roots.add(directory)

    if (workspace.source !== undefined) {
      architecturePath(workspace.source, `workspace ${id} source`)
    }

    return { id, directory, source: workspace.source === undefined ? undefined : resolve(directory, workspace.source) }
  }).sort((left, right) => right.directory.length - left.directory.length)

  const unitsById = new Map(units.map((unit) => [unit.id, unit]))
  const roles = new Set<string>()
  const scopesByUnit = new Map<string, { scope: ArchitectureTypes.ArchitectureMatchedScope; matches: (file: string) => boolean }[]>()

  for (const [index, scope] of scopes.entries()) {
    architectureKeys(scope, ['role', 'workspace', 'files', 'exclude'], 'scope')
    architectureId(scope.role, 'role')

    if (unitsById.get(scope.workspace)?.source === undefined || !scope.files.length) {
      throw new ArchitectureError(`Scope ${scope.role} needs a workspace with source and at least one files pattern.`)
    }

    roles.add(scope.role)
    const entries = scopesByUnit.get(scope.workspace) ?? []
    entries.push({ scope: { ...scope, index }, matches: architectureFiles(scope) })
    scopesByUnit.set(scope.workspace, entries)
  }

  const rulesById = new Map<string, string>()

  const policies = rules.map((policy, index) => {
    architectureKeys(policy, ['id', 'from', 'rule', 'level', 'options'], 'policy')
    architectureId(policy.id, 'policy ID')
    architectureKeys(policy.from, ['workspace', 'role', 'files', 'exclude'], 'selector')
    const { role, workspace } = policy.from

    if (workspace !== undefined && unitsById.get(workspace)?.source === undefined) {
      throw new ArchitectureError(`Policy ${policy.id} selects a workspace without source: ${workspace}.`)
    }

    if (role !== undefined && !roles.has(role)) {
      throw new ArchitectureError(`Policy ${policy.id} selects an unknown role: ${role}.`)
    }

    if (!['off', 'warn', 'error'].includes(policy.level)) {
      throw new ArchitectureError(`Invalid level for policy ${policy.id}: ${policy.level}.`)
    }

    const { id, rule, options } = policy

    architecturePolicyOptions(id, rule, options, roles)

    const existing = rulesById.get(policy.id)

    if (existing !== undefined && existing !== rule) {
      throw new ArchitectureError(`Policy ${policy.id} cannot change rule.`)
    }

    rulesById.set(policy.id, rule)

    return { policy: { ...policy, index }, matches: architectureFiles(policy.from), tier: architectureTier(policy.from) }
  }).sort((left, right) => left.tier - right.tier || left.policy.index - right.policy.index)

  return {
    file(filename: string): ArchitectureTypes.ArchitectureFile {
      const candidate = resolve(base, filename)

      const absolute = !architectureContains(base, candidate) && architectureContains(physicalRoot, candidate)
        ? resolve(base, relative(physicalRoot, candidate))
        : candidate

      const path = relative(base, absolute).split(sep).join('/')
      const unit = units.find(({ directory }) => architectureContains(directory, absolute))
      const source = unit?.source && architectureContains(unit.source, absolute) ? relative(unit.source, absolute).split(sep).join('/') : undefined
      const entries = unit && source !== undefined ? scopesByUnit.get(unit.id)?.filter(({ matches }) => matches(source)) : undefined

      return { path, workspace: unit?.id, source, scopes: entries?.map(({ scope }) => scope) ?? [] }
    },
    policies({ workspace, source, scopes: matched }: ArchitectureTypes.ArchitectureFile) {
      const winners = new Map<string, (typeof policies)[number]['policy']>()

      if (source === undefined) {
        return []
      }

      for (const { policy, matches } of policies) {
        const { from } = policy

        if ((!from.workspace || from.workspace === workspace) && (!from.role || matched.some(({ role }) => role === from.role)) && matches(source)) {
          winners.set(policy.id, policy)
        }
      }

      return [...winners.values()]
    },
  }
}
