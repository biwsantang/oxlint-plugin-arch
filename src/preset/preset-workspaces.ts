import { eslintCompatPlugin } from '@oxlint/plugins'
import { boundariesWorkspaces } from '../rules/boundaries/boundaries-workspaces.ts'

export default eslintCompatPlugin({
  meta: { name: 'arch' },
  rules: { 'boundaries-workspaces': boundariesWorkspaces },
})
