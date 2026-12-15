import { defineRule } from '@oxlint/plugins'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { architectureResolver } from '../../utils/architecture.utils.ts'
import { boundariesRelativeImportVisitors } from '../../utils/boundaries.utils.ts'
import { optionsFirst } from '../../utils/options.utils.ts'
import type { ArchitecturePolicy, ArchitectureRuleOptions } from '../../types/architecture.types.ts'
import type { ESTree } from '@oxlint/plugins'

export const boundariesArchitecture = defineRule({
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        additionalProperties: false,
        required: ['architecture', 'level'],
        properties: {
          architecture: { type: 'object' },
          level: { enum: ['warn', 'error'] },
        },
      },
    ],
    messages: {
      workspace: "[{{policy}}] Import '{{source}}' through the {{workspace}} workspace's package exports.",
      role: "[{{policy}}] Do not import '{{source}}' from the {{role}} role here.",
    },
  },
  createOnce(context) {
    const resolvers = new WeakMap<ArchitectureRuleOptions, ReturnType<typeof architectureResolver>>()
    let resolver: ReturnType<typeof architectureResolver>
    let policies: ArchitecturePolicy[] = []
    let workspace: string | undefined
    let directory: string

    function check(node: ESTree.Node, source: string): void {
      const path = resolve(directory, source)
      const target = resolver.file(path)

      for (const policy of policies) {
        if (policy.rule === 'boundaries-workspaces') {
          if (target.workspace !== undefined && target.workspace !== workspace) {
            context.report({
              node,
              messageId: 'workspace',
              data: { source, workspace: target.workspace, policy: policy.id },
            })
          }

          continue
        }

        const role = policy.options.target
        const tsPath = path.replace(/\.(m|c)?js$/, '.$1ts')
        const matchingRole = (file: typeof target) => file.scopes.some((scope) => scope.role === role)

        if (matchingRole(target) || (tsPath !== path && matchingRole(resolver.file(tsPath)) && !existsSync(path) && existsSync(tsPath))) {
          context.report({
            node,
            messageId: 'role',
            data: { source, role, policy: policy.id },
          })
        }
      }
    }

    return {
      before() {
        const options = optionsFirst<ArchitectureRuleOptions | undefined>(context)

        if (!options) {
          return false
        }

        resolver = resolvers.get(options) ?? architectureResolver(options.architecture)
        resolvers.set(options, resolver)
        const filename = resolve(context.cwd, context.filename)
        const file = resolver.file(filename)
        workspace = file.workspace
        directory = dirname(filename)
        policies = resolver.policies(file).filter(({ level }) => level === options.level)

        return policies.length > 0
      },
      ...boundariesRelativeImportVisitors(check),
    }
  },
})
