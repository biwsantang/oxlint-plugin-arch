import { describe, it } from 'vitest'
import { boundariesWorkspaces } from '../../../src/rules/boundaries/boundaries-workspaces.ts'
import { testerRun } from '../../utils/tester.utils.ts'

describe('arch/boundaries-workspaces', () => {
  it.each([
    {
      name: 'relative module stays in its workspace',
      filename: '/project/apps/cli/src/main.ts',
      code: "import './adapters/terminal.js'",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
    },
    {
      name: 'public package subpath works',
      filename: '/project/apps/cli/src/main.ts',
      code: "import { WikiRead } from '@wiki/core/read'",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
    },
    {
      name: 'relative import bypasses workspace package',
      filename: 'apps/cli/src/main.ts',
      code: "import { WikiRead } from '../../../packages/core/src/read.js'",
      options: { roots: ['apps/cli', 'packages/core'] },
      errors: ['boundary'],
    },
    {
      name: 'relative type re-export bypasses workspace package',
      filename: '/project/apps/cli/src/main.ts',
      code: "export type { Article } from '../../../packages/core/src/article.js'",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
      errors: ['boundary'],
    },
    {
      name: 'relative dynamic import bypasses workspace package',
      filename: '/project/apps/cli/src/main.ts',
      code: "export const load = () => import('../../../packages/core/src/read.js')",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
      errors: ['boundary'],
    },
    {
      name: 'TypeScript import type bypasses workspace package',
      filename: '/project/apps/cli/src/main.ts',
      code: "export type Article = import('../../../packages/core/src/article.js').Article",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
      errors: ['boundary'],
    },
    {
      name: 'TypeScript import assignment bypasses workspace package',
      filename: '/project/apps/cli/src/main.ts',
      code: "import Wiki = require('../../../packages/core/src/read.js')",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
      errors: ['boundary'],
    },
    {
      name: 'nested workspaces have their own boundary',
      filename: '/project/packages/core/test-fixtures/index.ts',
      code: "export * from '../src/read.js'",
      options: { roots: ['/project/packages/core', '/project/packages/core/test-fixtures'] },
      errors: ['boundary'],
    },
    {
      name: 'matching string prefixes do not imply ownership',
      filename: '/project/apps/cli/src/main.ts',
      code: "import '../../../packages/core-tools/src/read.js'",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
    },
    {
      name: 'root integration tests can target app source',
      filename: '/project/tests/integration.test.ts',
      code: "import '../apps/cli/src/main.js'",
      options: { roots: ['/project/apps/cli', '/project/packages/core'] },
    },
  ])('$name', (row) => testerRun(boundariesWorkspaces, row))
})
