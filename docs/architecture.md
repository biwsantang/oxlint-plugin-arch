# Explicit architecture policy

Use `oxlint-plugin-arch/architecture` with an existing Oxlint config to declare
where code lives and which relative imports are allowed. Dependency
installation and conventional directory names do not select policy. The
upstream [preset](folders.md), its Effect conventions, and the single-rule
`workspace-boundaries` entry are still available.

```js
// oxlint.config.mjs
import { defineArchitecture } from 'oxlint-plugin-arch/architecture'

export const architecture = defineArchitecture({
  root: import.meta.dirname,
  workspaces: {
    publisher: { root: 'tools/publisher', source: 'src' },
    wiki: { root: 'modules/wiki', source: 'code' },
    distribution: { root: 'release/npm' },
  },
  scopes: [
    { workspace: 'publisher', role: 'startup', files: ['main.ts'] },
    { workspace: 'publisher', role: 'provider', files: ['adapters/outbound/**'] },
    { workspace: 'publisher', role: 'composition', files: ['**/*.layer.ts'] },
  ],
  rules: [
    { id: 'public-exports', rule: 'boundaries-workspaces', level: 'error', from: {} },
    {
      id: 'startup-no-providers',
      rule: 'no-import-from-role',
      level: 'error',
      from: { role: 'startup' },
      options: { target: 'provider' },
    },
  ],
})

export default architecture.oxlint
```

With an existing config, append `architecture.oxlint.jsPlugins` to `jsPlugins`
and merge `architecture.oxlint.rules` into `rules`. Leave `overrides` in place.
Architecture policy uses separate rule IDs and leaves `no-restricted-imports`
and existing Effect and TypeScript checks intact.

## Workspaces, scopes, and precedence

- `root` is the absolute repository path. A workspace `root` is a literal
  repository-relative POSIX path; `source` is relative to that workspace.
  Use `'.'` for the root itself. The deepest workspace owns a path.
  A workspace without `source` can be the target of a workspace boundary,
  but its own files have no architecture policy.
- Scopes assign project-defined roles. `files` and `exclude` are relative to
  the selected workspace's `source`. Use `*` for zero or more characters
  within a segment, `?` for one, and a whole `**` segment for recursive
  matching. Use separate array entries for alternatives. Exclusions win
  within their selector. No directory scan is needed to add a future match.
- `from` intersects its workspace, role and file selectors. `{}` matches
  every declared source. A file may have many roles. A role adds no
  checks by itself.
- Policies apply in three tiers: workspace-wide (including `{}`), role,
  then file selectors (`files` or `exclude`). Within a tier declaration
  order wins. The last matching entry for an `id` replaces that policy
  in full. Give independent policies distinct IDs so both remain active.
  Use `off` at a narrower selector to make an explicit exception.

`boundaries-workspaces` rejects relative imports into another declared
workspace. `no-import-from-role` rejects relative imports into files in its
`options.target` role, including files in the same workspace. The checks
recognize static imports and direct re-exports, literal dynamic imports,
TypeScript import types, and TypeScript `import = require()` declarations.
When a relative `.js`, `.mjs`, or `.cjs` path is absent, a matching existing
`.ts`, `.mts`, or `.cts` path can select a file role. Other paths are matched
lexically. Bare imports, resolver aliases, computed strings, plain CommonJS
calls, symlinks within the repository, and transitive dependencies are outside
these checks.

## Explain a file

```sh
node --input-type=module -e \
  "import { architecture } from './oxlint.config.mjs'; console.dir(architecture.explainArchitecture('tools/publisher/src/main.ts'), { depth: null })"
```

The result shows the owning workspace, source-relative path, all matching
scopes, and the winning policy for each ID, including `off` exceptions.
Each `index` is the zero-based position of that scope or policy in your
configuration. The same resolver powers both this output and lint.
