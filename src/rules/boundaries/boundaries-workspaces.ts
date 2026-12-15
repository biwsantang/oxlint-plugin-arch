import { defineRule } from '@oxlint/plugins'
import { dirname, resolve, sep } from 'node:path'
import { boundariesExportVisitors, boundariesLiteralSource } from '../../utils/boundaries.utils.ts'
import { optionsFirst } from '../../utils/options.utils.ts'
import type { BoundariesWorkspacesOptions } from '../../types/boundaries.types.ts'
import type { ESTree } from '@oxlint/plugins'

export const boundariesWorkspaces = defineRule({
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        additionalProperties: false,
        required: ['roots'],
        properties: { roots: { type: 'array', minItems: 2, uniqueItems: true, items: { type: 'string', minLength: 1 } } },
      },
    ],
    messages: {
      boundary: "Use the target workspace's package exports instead of importing '{{source}}' by relative path.",
    },
  },
  createOnce(context) {
    let roots: string[] = []
    let owner: string | undefined

    function boundaryOwner(path: string): string | undefined {
      return roots.find((root) => path === root || path.startsWith(`${root}${sep}`))
    }

    function boundaryCheck(node: ESTree.Node, source: string | undefined): void {
      if (!source || !/^\.\.?($|\/)/.test(source)) {
        return
      }

      const target = boundaryOwner(resolve(dirname(context.filename), source))

      if (target && target !== owner) {
        context.report({
          node,
          messageId: 'boundary',
          data: { source },
        })
      }
    }

    return {
      before() {
        const options = optionsFirst<BoundariesWorkspacesOptions>(context, { roots: [] })
        roots = options.roots.map((root) => resolve(context.cwd, root)).sort((left, right) => right.length - left.length)
        owner = boundaryOwner(resolve(context.cwd, context.filename))

        return owner !== undefined
      },
      ImportDeclaration(node) {
        boundaryCheck(node, node.source.value)
      },
      ...boundariesExportVisitors(boundaryCheck),
      ImportExpression(node) {
        boundaryCheck(node, boundariesLiteralSource(node))
      },
      TSImportType(node) {
        boundaryCheck(node, node.source.value)
      },
      TSExternalModuleReference(node) {
        boundaryCheck(node, node.expression.value)
      },
    }
  },
})
