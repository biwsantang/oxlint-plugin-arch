# boundaries-architecture

Check relative imports against declared workspaces and file roles.

❌ An entry imports a concrete provider when only composition files should reach it:

```ts
import { postComment } from './adapters/outbound/github.js'
```

✅ The entry imports the layer that supplies the provider:

```ts
import { actionLayer } from './action.layer.js'
```

| Option | Meaning |
|---|---|
| `architecture` | Workspace roots, scopes, and policies passed to [`defineArchitecture`](../architecture.md). |
| `level` | Evaluate `error` or `warn` policies after resolving precedence. Use the same severity in Oxlint. |

`defineArchitecture()` configures the rule automatically and can emit both
severities. No manual rule options are needed with that entry point.
