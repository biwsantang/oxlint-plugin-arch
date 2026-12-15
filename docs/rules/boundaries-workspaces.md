# `arch/boundaries-workspaces`

Forbid relative imports between configured workspace roots so workspaces use declared package APIs.

```ts
// apps/cli/src/main.ts
import { WikiRead } from '../../../packages/core/src/read.js' // ❌
import { WikiRead } from '@wiki/core/read' // ✅
import { parseArgs } from './adapters/terminal.js' // ✅
```

| Option | Meaning |
| --- | --- |
| `roots` | Workspace directories, absolute or relative to Oxlint’s working directory. The deepest root owns a file. |

```ts
'arch/boundaries-workspaces': ['error', { roots: ['apps/cli', 'apps/action', 'packages/core', 'packages/shared-utils'] }]
```

Checks static imports, re-exports, literal dynamic imports, and TypeScript import types and import assignments. This is a lexical check for ESM workspace source: it does not resolve aliases, symlinks, computed imports, or CommonJS calls. Package `exports` defines public subpaths; use Oxlint’s native `no-restricted-imports` for project-specific dependency directions, such as keeping app packages and platform APIs out of Core.
