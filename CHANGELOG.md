# Changelog

## Unreleased

- Add the opt-in `arch/boundaries-workspaces` rule and the `workspace-boundaries` plugin entry point for repositories that only need explicit workspace boundaries.
- Add an opt-in `architecture` entry point with explicit workspace roots, folder and filename roles, ordered import policies, and per-file explanations.

## 0.13.11

- `arch/layout-pipe`: new `allow` option. A pipe whose every step is a plain reference matching an allowed dotted name (`*` matches any text, e.g. `*.declared`) is not reported after a multi-line call. Call steps and other references still report.

## 0.13.10

- `arch/naming-imports`: `--fix` renames a misnamed default or namespace import and every use of it in the file, when the entry allows one name and the file does not use that name yet.

## 0.13.9

- `arch/code-paired-call`: dotted names in `when` and `require` (`rpcErrors.message`) match the receiver and method (resolving aliased receiver imports), so `rpcErrors.message(...)` satisfies a pair without letting unrelated `.message(...)` calls through.

## 0.13.8

- `arch/naming-labels`: an entry with `prefix` lets the label go on after the name and a space, so `layer(…)('order.delivery while the clock stops', …)` passes in `order.delivery.test.ts`.
- `arch/code-paired-call`: `require` takes a list, and any one of its calls satisfies the pair.
- `arch/copy-hardcoded`: code samples (`create_order(`, `productId, quantity, link`) and units after a value (`/1k –`, `24h`) no longer report.

## 0.13.7

New rules, all off until a config turns them on:

- New `arch/backend-table-owner`: a top-level `selectFrom` or any `insertInto`, `updateTable` or `deleteFrom` on a table another domain owns reports; joins and subqueries pass. Owners come from an `owners` map, or from table names prefixed with a known domain (the `domains` list and the folders beside the file's domain).
- New `arch/comments-docblock`: exported declarations, `export default function` and `export default class` included, need a `/** … */` docblock right above them, filtered by `kinds` and `names`; re-exports are skipped.
- New `arch/comments-header`: a file starts with a comment that matches `comment` on line 1, optionally only when it imports a source that matches `imports` or matches `files`; a matching comment further down reports as misplaced.
- New `arch/copy-hardcoded`: text typed into JSX reports: text children, string children and the string values of `placeholder`, `title`, `aria-label`, `alt` and `label`. Text without a letter passes, and URLs, paths, `mailto:`, `tel:` and `#` anchors are ignored by default; `exclude` skips files.
- New `arch/effect-config-keys`: an env key read through `Config.string('KEY')` and the other `Config` readers starts with a prefix built from the path (`{DOMAIN}_` with `file: 'domains/{domain}/**'`) or a shared prefix in `allow` (`APP_`).

New options, off by default:

- `arch/backend-orpc-output`: `roots` checks oRPC contract procedures too: a call chain that starts at one of `roots` calls each `require` method (`.output()` by default, `['output', 'meta']` for both). Methods called inside arguments do not count, a chain that calls an `ignore` method (`.router()`) is skipped, and `message` extends every report. Without `roots` the rule checks `.handler()` chains as before.
- `arch/effect-service-params`: `values` reports a member typed as a matching value (`values: '^Effect\\.Effect$'` makes a read without input a function), and `params` caps how many parameters a method takes.
- `arch/naming-keys`: `calls: false` reports a call bound as a value (`catalog: catalog()`) instead of a reference, and `types` checks the keys of a named interface or object type (`Tables`) against `keys`.
- `arch/naming-labels`: an entry with `always` checks `name` on a call that is not assigned to a name too, so `layer(AppLayer)('order.delivery', …)` can be held to its file name.
- `arch/tests-assertions`: `max` caps the assertions in one test, and `last` requires the assertion to be the test's last statement, inside `Effect.gen` too.
- `arch/tests-titles` documents a lowercase-title setup: `deny: '^\\p{Lu}'` with `flags: 'u'`.

## 0.13.6

Fixes that make rules report what they already promised, so Effect code and Effect tests may get new reports:

- `arch/code-inside` follows a callback through wrapper calls, so `db.transaction(Effect.gen(function* () { … }))` and `db.transaction(Effect.fn('…')(function* () { … }))` are checked; the preset's "start the workflow after the commit" ban now reaches Effect transactions.
- `arch/code-object-params` checks constants built with `Effect.fn` and `Effect.fnUntraced` through their generator.
- `arch/tests-assertions` and `arch/tests-titles` follow `@effect/vitest`'s `it.effect` and `it.live` (with `.each`), and `tests-assertions` reads `test`/`it` imported from `@effect/vitest` and the `expect` fixture from the second argument of `it.effect.each`.
- The backend test rules (`arch/tests-concurrent-db`, the `helpers/` import ban) cover a `test/` folder as well as `tests/`, like the rest of the tests group.

## 0.13.5

Preset defaults that change what an app reports:

- React packages that are not UI kits get the web app's placement and context rules: components are TSX, hooks are `.ts` files in `hooks/`, `createContext` lives in `context/`, and `services/**/*.client.ts` exports follow the frontend prefix.
- Hook files `use-<name>.ts` and `use-<name>.<platform>.ts` export `use<Name>`; in a UI kit `use<Name>` or `useIs<Name>`, so shadcn's `use-mobile.ts` keeps `useIsMobile`.
- A web app with `services/rpc.client.ts` (or `services/rpc/rpc.client.ts`) bans importing it from `components/`, by path or through the package's own `#alias`; routes, `app/` and `pages/` keep it.
- Effect frontend packages: pages under `pages/` follow the component rules plus `<Name>Page` exports, components export the component their file names, `components/` and `pages/` call `use()` instead of `useContext()` and no `localStorage` or `sessionStorage`, `context/` and `constants/` files name their exports, and the contract package's `*/*.service` files are banned.
- Effect servers: `*.config.ts` and `*.utils.ts` are domain file names, a domain config file may import `effect/Config`, an `Activity.make` name is kebab-case, tests nest functions five deep and skip `effect-yield-name`, and `mails/*.mail.ts` may import dynamically.
- Effect contracts: `*.schemas.ts` puts schemas first and counts against `limits.types`, `shared/*.schemas.ts` may export function constants, a service skips `effecttsgo/lazy-effect` and takes `<Name>Schemas.` params, `*.constants.ts` exports `<STEM>_…` names, and `contract.constants.ts` may re-export. A contract with `*.tables.ts` files gets that kind; one with services and no `*.layer.types.ts` drops that kind.
- Effect's `max-len` ignores strings and template literals, like the base style, and is off in `.tsx` files, where class lists and copy run long.
- `limits.lines` and `limits.types` default to 2000; Effect actions and queries no longer carry their own 1000.
- A fragment's `layout.folders` and the config's own combine, like `layout.files`.
- A `limits.types` below `limits.lines` holds for types and schemas files.
- Effect server test exceptions apply to a `test/` or `tests/` folder, or to the files a custom test glob matches, never to a whole `src/`.
- Effect frontend components may be `forwardRef`, `memo` or `lazy` constants named after the file, exported or not; `useContext` messages point to a hook in `hooks/`, which works on React 18 too. A frontend package without `src/` keeps its contract-service ban.
- Tests may use `.todo` (`vitest/warn-todo` is off and `arch/tests-modifiers` bans `only` and `skip`).
- Effect frontend packages also: `components/` and `pages/` build no Schema (`Schema.Struct`, `Literals`, `Union`, `Array`, `Record`) and keep folder names as is; `constants/*.constants.ts` stop at 400 lines; `services/*.client.ts` call no `Date.now`, `DateTime.now`, `Math.random` and export no `<stem>Client…`; `types/*.types.ts` export `<Stem>…` without `Client`; the package calls no `JSON.stringify`, `parseInt` or `parseFloat`. An Effect web app with a contract bans those three calls too, when the app itself uses Effect.
- A React package with `tailwind` and no stylesheet of its own uses the stylesheet of the app that depends on it (TanStack, Next or a plain React app), like a kit.
- A root `alchemy.*.ts` file skips `import-extra/no-relative-packages`.
- `arch/naming-exports` (and every `{Name}`/`{name}` placeholder) drops route markers: TanStack `$param`, `$` splat, `{-$optional}`, `prefix{$param}suffix`, `(group)`, `[.]` escapes, `_pathless`, `name_` and `__root`, and Next `[id]`, `[...slug]`, `[[...slug]]`, `(group)`, `(.)intercept` and `@slot` become plain words (`AdminUsersUserIdRoute`, `ShopSlugPage`).
- TanStack apps name each route's component after its path (`PostsPostIdEditRoute`); Next and Vinext apps name each page after its folders (`BlogSlugPage`, `…Layout`), App Router and Pages Router alike. Turn it off or replace it with `arch/naming-exports` on the routes folder.

Options:

- New `extends` on `preset()`: a list of `{ sets, folders }` fragments merged left to right before the config's own; `PresetFragment` is exported.
- `imports.aliases` is read from each workspace's `package.json` `imports` (`"#server/*": "./src/*"`) and applies inside that package only, as Node resolves it; your aliases win and `false` drops a read one. The same aliases reach `arch/boundaries-tanstack` and `arch/boundaries-next`.

## 0.13.4

- New `dillon-anti-slop/no-reduce-accumulator-copy`, on in every preset project beside `oxc/no-accumulating-spread`: a reducer that copies its accumulator with `Object.assign`, `Array.from` or an array copy method.
- New `dillon-anti-slop/no-array-filter-map`, off in the preset: a `filter` then `map` (or `map` then `filter`) over a known array. Turn it on with `'dillon-anti-slop/no-array-filter-map': 'error'` in a folder's `rules`.
- `dillon-anti-slop` type rules synced with upstream and Christoph Nakazawa's faster versions: aliases resolve in the scope they are used in, generic wrappers (`Identity<unknown>`) and `string | unknown` are seen through, `no-known-value-widening` reports known values passed to `unknown` type guards and only reports records whose key is `string`, `number`, `symbol`, `PropertyKey` or a local alias of one, and `no-unsafe-dictionary-type` allows generic constraints; generic arguments resolve in the scope that wrote them, so nested (`Identity<Identity<unknown>>`) and swapped aliases are seen through.
- `dillon-anti-slop/no-unknown-parameters` and `dillon-anti-slop/no-object-parameters` name a destructured or defaulted parameter by its binding only (`claims`, not `claims: object = {}`).

## 0.13.3

Preset defaults that change what an app reports:

- Effect servers, locked: source files live only in `application/`, `domains/`, `rpc/` and `mails/`; a file in `rpc/` is `rpc.<name>.ts` and a handler group holds no folder; a prompts file holds only exported constants.
- Effect contract packages, locked: a contract folder holds no folder, and a file beside the folders is `contract.ts`, `contract.<name>.ts`, `errors.ts` or `index.ts`.
- Effect servers, locked: a `decode<What>` constant in an actions, queries or utils file must be read at least twice; one read once is written where it is used.
- Effect servers, locked: test files in `tests/` and `test/` named `*.spec.ts` hold only test calls, like `*.test.ts`.

Rules and options:

- New `effect.module`: an Effect module package layout, off unless a folder sets it. `effect: { module: 'kit-{module}' }` on a folder of packages locks each package's file names, per-kind top level, layer, driver, adapter and types files, spans, import names, tests, support, factories and migrations; `module: 'flat'` is one contract or helper per file. Options: `name`, `kinds`, `parts`, `spans`, `imports`, `tests`, `migrations`.
- New `effect.errors: { files, base }`: where error classes live and the one file that may call Effect's raw error constructors. Without it, `**/*.errors.ts` as before.
- Preset `naming.imports`: the most specific key now wins (fewest placeholders, then the longest fixed text), not the first written.
- `naming-labels` and `naming-imports` take `file`, a path template whose placeholders (`kit-{module}/src/**`) join the ones read from the path; `**` in a path template stands for any folders.
- `naming-imports` entries take `**/` in `source`, `drop` (a regex removed from a capture before casing) and `name: false` (skip that import); the preset's `naming.imports` map takes an entry object as a value.
- `files-top-level` takes several option objects and `when`: globs of sibling file names that must exist for the check to run.
- `files-top-level` entries take `uses`: the least number of times a declared name is read in the file.
- `message` on `naming-labels`, `naming-imports`, `naming-pairs`, `naming-declarations`, `naming-exports`, `naming-keys`, `files-exports`, `effect-service-params`, `effect-yield-name`, `effect-yields-first`, `effect-layer-keys` and `react-props`, added to every report; `naming-labels`, `naming-imports` and `naming-pairs` entries take their own `message`.
- The path capture options (`file`, `placeholder`, `stem`, `singularize`, `roles`, `separators`) on `naming-keys`, `naming-declarations`, `files-siblings`, `effect-service-params`, `effect-layer-keys`, `boundaries-deny`, `naming-labels` and `naming-imports`; in `naming-keys`, `singularize` still applies to the last key only.
- `when` (sibling file globs, `!glob` for "only when absent") on `files-exports`, `naming-file` and `files-siblings`.
- `files-siblings`: a `require` entry that is a list passes when any one exists; `forbid` lists files that may not sit beside; `file` captures reach other folders (`../src/{name}.{kind}.ts`).
- `effect-yields-first` takes `allow` (calls that may come first) and `services` (what counts as a dependency).
- `effect-layer-keys` takes `missing: 'error'` to report a layer whose service file or declaration is missing; the default `'skip'` keeps today's output.
- `boundaries-deny` and the preset `deny` group: import keys, call keys, `only[].imports`, `only[].in` and messages take `{folder}`, `{parent}`, `{stem}`, `{file}`, `{domain}` and the captures of `file`; preset `deny` takes `file`, `placeholder`, `stem` and `singularize`.
- `effect.strict` takes an object to turn single areas off: `code`, `places`, `domains`, `rpc`, `mails`, `tests` on a server; `places`, `kinds`, `service`, `errors` on a contract package.
- New `effect.yields`, `effect.labels` and `effect.handlers`: yield names, extra span and label entries by file pattern, and rpc handler key paths to skip, without restating the convention's rule.
- New `effect.server: { folders, kinds, operations, spans, rpc, tests }` and `effect.contract: { kinds, root, service }`: the server and contract conventions' folders, file kinds, operation words, handler file, test globs, contract root files and service key, with `!name` to remove a default.
- `effect.errors` takes `constructors`, `message`, `tag` and `code`, and `files` is optional; on a contract package `errors.files` replaces the contract's own errors file shape.
- `effect.module`: a module may hold an unsplit `M.driver.ts`, `M.adapter.ts` and `M.index.ts`; test support files keep their top-level lock; a dashed module's types file may re-export its own `M-<part>.types.ts`.
- `effect-layer-keys` `message` takes the path placeholders, and `{Path}` and `{Key}` on an extra key.
- `effect.module.tests.fixtures`: globs under the test folder for whole framework apps, with file names, async functions, dynamic imports and the top level unchecked.
- New `layout.folders`: the folder names allowed under each package's source; off unless set, `!name` removes an inherited one.
- A group set to `false` (or `top: false`) on a file key now turns it off also where a broader file key or a convention turned it on.

## 0.13.2

Preset defaults that change what an app reports:

- Effect contract packages also accept `<d>.service.ts`, which holds no functions (`files-no-functions`), next to `<d>.layer.types.ts`.
- Effect servers and contract packages are locked by default (`effect.strict`, on): the top level of each file kind, yielded service names, dependencies yielded first, layer keys against function names and against the service class, rpc and mail file and export names, workflow, constant, config and prompt names, the service key, error tags and codes, and tests that hold only test calls. `effect: { strict: false }` on the app or package turns the lock off; `docs/groups/effect.md` lists every key.
- Effect servers, locked: a layer binds no inline function, under `*.of` as well as `*.bind`; the span inside `X.toLayer(Effect.fn('…'))` follows `X`; an rpc handler returns the call its key path names (`naming-keys` `delegate`).
- Effect contract packages, locked: a contract file has `<d>.service.ts` beside it (`files-siblings`), calls no `Schema.Struct`, and a service method takes a `<D>…Params` type (`effect-service-params`).
- Effect servers: in `*.actions.ts` and `*.queries.ts` an `Effect.fn` span follows its function's name (`orderActionScheduleCancel` is `'order.schedule.cancel'`), and in `*.workflows.ts` a `Workflow.make` name is its constant without `Workflow` (`naming-labels`).

Rules and options:

- New `files-top-level`: `allow` lists what may sit at the top level of a file, `deny` what may not, by kind (`type`, `interface`, `enum`, `class`, `const`, `let`, `function`, `function-const`, `call` and the rest), name, and what builds a constant (`from: '^Schema\\.'`).
- New `naming-imports`: an import takes the name its specifier expands to, such as `@scope/kit-{package}` as `{Package}Kit`, as a namespace import by default.
- New `naming-labels`: the text label of a call (a span, a workflow name, a service key, an error tag or code) follows the name the call is assigned to, or a pattern.
- New `naming-keys`: a value bound under an object key is named after the key path, such as `schedule.cancel` and `orderActionScheduleCancel`.
- New `naming-pairs`: two calls of one chain take values that share a name, such as a procedure's input and output Schemas.
- New `files-siblings`: a file needs other files beside it, such as a contract next to its service.
- `naming-keys` also reads exported objects (`exports`) and takes `keys` (a pattern for the keys themselves), `inline: false`, `delegate` (a handler returns the call its key path names), `allow`, `singularize` and the `{Key}` placeholder; `name` is now optional.
- `naming-labels` takes `within`: a label passed into a call is named after that call's receiver (`X.toLayer(Effect.fn('…'))`).
- New `effect-service-params`: a method of a service class takes a named params type, `<Folder>…Params` by default, with `name`, `allow` and `declaration`.
- `effect-schema-first` takes `allow`: exported values that are not Schemas, such as a filter, need no derived type.
- New `effect-layer-keys`: a layer binds exactly the methods its service class declares in another file.
- New `effect-yields-first`: service yields come before any other statement of a generator.
- New `code-inside`: a call banned inside another call's callback, such as a workflow started inside a transaction.
- `naming-file` takes `template`, a path the file must fit; a placeholder written twice must hold the same text (`{group}/rpc.{group}.{area}.ts`).
- New `effect-yield-name`: a `const` holding a yielded service is named after it (`const orders = yield* Orders.Orders`), with `names` and `allow`.
- The `top` group takes `stem`, `singularize`, `roles`, `separators`, `file` and `placeholder`; a `files-top-level` report says what each allowed entry requires.
- New `top` group: `top: ['describe', 'it', 'it.each']` on a folder or file key runs `files-top-level`; `import` is always allowed. On by default and empty.
- Preset `sets`: name a list or a map once and write `{name}` in any key or list, or `each: 'name'` on a list entry, instead of constants and helpers above the config.
- `deny.only` and `boundaries-deny` `only`: imports and calls used in the listed places only, each side one value or a list.
- `naming.imports` in the preset: specifier template to import name.
- `effect.files` adds or removes (`!`) contract file kinds, such as `*.policy.ts`.
- `naming-exports`, `naming-declarations` and `files-exports` read `{folder}`, `{parent}`, `{stem}` and `{file}` from the path in patterns and names; an uppercase placeholder is constant case.
- `naming-exports` and `naming-declarations` take `prefix`, the places a prefix may come from (`file`, `folder`, `parent`); `naming-exports` `template` takes several `export` names and a `file` with folders.
- `naming-declarations` takes several option objects, one check per kind.
- `files-exports` takes `file`, a path template whose placeholders `names` and `patterns` use.
- `naming-exports` `template` with a `file` that has no placeholder now checks that file; before, it was skipped.
- New page: [What a file may contain](docs/files.md).

## 0.13.1

Preset defaults that change what an app reports:

- `effect` group: `layout-call-arguments` adds `pipe: { min: 2 }`; `layout-call-depth` counts through callbacks; `layout-object` adds `params`, `nested`, `siblings` and `inner: 2`; `layout-ternary` splits a one-line ternary over 100 columns (was `fit: false`); `layout-type-arguments` is on with `min: 3`.
- Effect servers: `comments-code` keeps one-line step comments (`steps: true`); `effect-layer-file` names local layers `<Role>Layer` (`suffix: 'Layer'`). An app that keeps `layer<Role>` writes `'apps/server/src/domains/*/*.layer.ts': { rules: { 'arch/effect-layer-file': 'error' } }`.
- `sql` group: `layout-chain` breaks Kysely chains of 3+ calls.
- Effect servers and contract packages ban `ai` and `@ai-sdk/**` ("Use effect/ai.").

Rules and options:

- Preset: when several file keys match one file, their settings merge on it, broadest key first; before, the later key's group or `rules` replaced the earlier one's, so a broad key could undo a convention's exception.
- `boundaries-*`: the `@/`, `#/` and `#services/` prefixes resolve `..` segments, so `#services/chat/../service` reaches the registry check.
- `react-memo` also reports `R['memo']` and a `{ default as R }` import.
- Vendored `require-safety-comment-for-type-assertion` matches a `comment` that starts with a non-ASCII letter.
- `effect-layer-file` takes `suffix`, such as `'Layer'`, to name local layers `<Role>Layer`; it also recognises those names as Layers.
- `comments-code` takes `steps`: a single `//` line directly above a statement in a function, or above a property in an object literal, stays.
- `layout-object` takes `params`, which splits a one-line destructured parameter with `min` properties, and `nested`, which splits a one-line object holding an object or function.
- `layout-call-arguments` takes `pipe: { min }`, which splits a one-line pipe with `min` steps even while `split` is off.
- `layout-pipe` takes `methods`, and `layout-call-arguments` `pipe.methods`, for pipe methods other than `pipe`.
- `naming-types` takes `pattern`; `types-local-alias` takes `allow`.
- `react-dynamic-classes` takes `attributes`; `react-empty-effect` takes `hooks`; `react-memo` takes `names`, `sources` and `message`.
- Vendored `no-shape-in-symbol-names` takes `terms`; `require-safety-comment-for-type-assertion` takes `comment`.
- `boundaries-imports`, `boundaries-next` and `boundaries-tanstack` take `conventions` for every file and folder name they read; `boundaries-imports` `portable` also takes a folder name, and `boundaries-tanstack` takes `serverHooks`. The `#services/` prefix follows the services folder.
- New `layout-type-arguments`: a one-line type argument list holding a union of `min` types puts each type on its own line, each after a leading `|`.
- `layout-object` `nested` reports without a fix inside a ternary or before a chained call; new `inner` splits an object with `inner` or more entries inside a split object, at every depth; new `siblings` splits an object argument to match a split sibling call in the same array.
- With `layout-call-arguments` `pipe` set, `join` leaves every pipe as written.
- `layout-call-arguments` `hug` also reports a call whose argument drops to the next line while `)` stays on it, and splits it fully.
- `code-inline` no longer asks to inline a top-level value when the result would pass `max` columns or `nesting`.
- `layout-call-depth` takes `callbacks`, which counts nesting through inline callbacks; `code-inline` takes the same `callbacks`, and the `effect` group sets both.

## 0.13.0

### Migrating from 0.12

Every line an app's config may need to change. A removed option throws ``Unknown option``; the other rows change what detection adds or what a group sets, so read them against your config.

| Was | Now |
| --- | --- |
| `'apps/server': { orpc: { composers: ['bulkOutput', 'rpcPaginationOutput'] } },` | `'apps/server': { orpc: true },` a plain function around a named schema passes by itself; the line can go where the `backend` recipe applies |
| `'arch/backend-orpc-output': ['error', { composers: ['bulkOutput'] }]` | `'arch/backend-orpc-output': 'error'` |
| `'apps/server': { backend: { writes: ['insertInto', 'updateTable', 'deleteFrom', 'mergeInto', 'replaceInto', 'dispatch', 'send', 'publish'] } },` | `'apps/server/src/services/**/*-query.*.ts': { deny: { calls: { publish: 'Query files only read; move writes to an action.' } } },` (`send: false` drops a built-in call) |
| `'apps/server': { sql: { sanitizers: ['escapeLike'] } },` | `'apps/server/src/services': { rules: { 'arch/backend-sql-like': ['error', { sanitizers: ['escapeLike'] }] } },` |
| `'apps/web': { forms: { resolver: 'zodResolver' } },` | `'apps/web': { rules: { 'arch/code-paired-call': ['error', { when: 'useForm', require: 'zodResolver' }] } },` |
| `'apps/web': { externals: { packages: [...externals, 'ai', 'stripe'] } },` | `'apps/web/vite.config.ts': { rules: { 'arch/files-externals': ['error', { packages: [...externals, 'ai', 'stripe'] }] } },` |
| `'.': { layout: { suffixes: ['prompts', 'driver'] } },` | `'.': { layout: { files: ['*.prompts.ts', '*.driver.ts'] } },` |
| `'apps/server': { layout: { suffixes: ['gateway'] } },` (the strict name check allowed the name in every app) | `'.': { layout: { files: ['*.gateway.ts'] } },` for every app, or the same line on `'apps/server'` for that app only: the check follows the list of the folder a file is in |
| `'apps/web': { ...recipes.react, layout: { services: 'flat' } },` on a detected TanStack app (merged with the detected recipe) | `'apps/web': { layout: { services: 'flat' } },` (a recipe you write replaces the detected one, so drop it or write the right one: `{ ...recipes.tanstack, layout: { services: 'flat' } }`) |
| `'packages/core': { effect: true },` on a workspace that depends on `effect` | the line can go: it is detected, as a backend in Effect style when it has a backend package or `domains/`; `'packages/core': recipes.library` opts out |
| a React workspace that depends on `effect`, with no `effect` line | it gets `effect: { code: false }` (type assertions, line width, the optional packages) and the four import bans; `'packages/ui': { effect: false }` turns them off |
| `'.': { deny: { imports: { effect: '…', zod: '…', 'ts-pattern': '…', dayjs: '…' } } },` | the lines can go where the workspace depends on `effect` or uses `recipes.effect`; `deny: { imports: { dayjs: false } }` drops one |
| `'packages/ui': { deny: { imports: { '@acme/web': '…', '@acme/web/**': '…' } } },` on an Effect UI kit | the line can go: a UI kit with the `effect` group bans every other workspace package that is not a UI kit; `deny: { imports: { '@acme/web': false } }` drops one |
| a package with `pages/` or `link.tsx`, detected as `ui` | it is detected as `react`; `'packages/x': recipes.ui` keeps the kit |
| `'.agents': { console: true },` | the line can go; `.agents` uses the default quotes and semicolons, and `'.agents': { style: { quotes: 'double' } }` keeps the root's |
| `effect: true` relying on width 160 | `effect: { width: 160 }` |
| `rules: { 'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }], 'eslint-js/max-len': ['error', { code: 140, ignoreUrls: true, ignoreComments: true, ignoreRegExpLiterals: true }], 'arch/code-object-params': ['error', { all: true, services: true }], 'arch/code-switch': ['error', { message: 'Branch with Match.' }], 'arch/naming-exports': 'off' }` on an Effect folder | the lines can go: the `effect` group sets them; `rules: { 'typescript/consistent-type-assertions': 'off' }` turns one off |
| `'arch/backend-sql-like': ['error', { methods: ['like', 'ilike'], operators: ['where'], sanitizers: ['escapeLikeWildcards'] }]` | `'arch/backend-sql-like': 'error'`; a line that set only `sanitizers` now also checks `where` calls, and `operators: []` keeps the old reach |
| `deny: { imports: { '**/domains/*/!(*.layer.ts)': '…' } }` (the `*` read as a literal, so every file matched) | the same line skips `*.layer.ts`; ban those files with their own entry if you relied on it |

Where a config ends up: the whole config of an Effect app with a server, a contract package, a frontend package, a UI kit and a TanStack app ([`examples/effect.oxlint.config.ts`](examples/effect.oxlint.config.ts)).

```ts
export default preset({
  root: import.meta.dirname,
  folders: {
    '.': { deny: { imports: { '@acme/kit-queues': 'Workflows are the only background primitive.' } } },
    'apps/server/src/domains': {
      deny: { imports: { '@acme/kit-!(contracts)/!(schema|contract)': 'Never a kit driver subpath.' } },
    },
    'alchemy.*.ts': { rules: { 'import-extra/no-relative-packages': 'off' } },
  },
})
```

### Added

- Preset keys: a key in `folders` can be a list of folders (`src/lib/{dgsi,dr}`), one file (`src/app/default.tsx`) or a file pattern (`apps/server/src/domains/**/*.actions.ts`). A file key takes what a folder takes, except `source`, `services`, `tanstack`, `next`, `expo`, `backend`, `console`, `kit` and `layout.operations`; it changes the settings of the files it matches on top of their folder's, the later of two file keys wins, its `rules` come after every folder's, and `false` ignores its files. A missing literal file throws; a pattern that matches nothing does not. A folder written alone and inside a folder list (`'packages/ui'` and `'packages/{ui,frontend}'`) merges in config order instead of throwing "listed twice".
- `layout.files`: the file names a folder's service layout allows, such as `['*.prompts.ts', '*.gateway.ts', '!*.utils.ts']`. The list adds to the parent folder's list, starting from the built-in names (`*.service.ts`, `*.client.ts`, `*.server.ts`, `*.rsc.ts`, `*.rsc.tsx`, `*.utils.ts`, `*.types.ts`, `*.constants.ts`, `*.handler.ts`, `*.test.ts`, `*.spec.ts`, `*-action.*.ts`, `*-query.*.ts`); `!name` removes one. A `*.<word>.ts` name that is not built-in gets every check a `layout.suffixes` word got.
- Detection may add file keys; an app's file key with the same key merges over it, and `layout.files` lists from a convention and the app add up.
- Effect server conventions: a unit with the `effect` group whose source holds `domains/` gets the backend recipe's groups with `services: 'domains'`, and detection adds its conventions as folder and file keys: the domain file names, export names for actions and queries, 1,000-line actions and queries, no writes or actions imports in queries, the layer file rule on layer and driver files, no query builder or database in workflows, no types or inline object shapes (with `types: { placement: false }` on the unit, so the `types` group's placement advice stays off), no functions in constants files, no web frameworks, `effect/Config` only in `application/app.config.ts`, layers and workflows only into `application/app.ts`, JSX only in `mails/*.mail.tsx`, docblocks on functions (`arch/comments-code` with `jsdoc: true`) and delegating `rpc` handlers. Each key can be restated to extend, override or turn off.
- Effect contract conventions: a unit with the `effect` group whose source holds a `<d>/<d>.contract.ts` gets file keys for its file names, folder-prefixed file names, domain-prefixed exports (`Admin` first in admin files, a plural folder drops its `s`), constants and types only in schemas and contract files (a function, exported or local, reported once by `arch/files-no-functions`; functions allowed in `shared/` and `contract*.ts`), no functions in errors and layer types files, `arch/types-imported-alias` and `arch/schemas-single-use` for `Schema`, and `types: { placement: false }` on the unit. Each key can be restated to extend, override or turn off.
- Effect error classes: every unit with the `effect` group denies `Schema.TaggedError`, `Schema.ErrorClass`, `Data.TaggedError` and `Data.Error` outside `*.errors.ts`.
- Frontend package conventions: a React package with the `effect` group and `pages/` or `link.tsx` gets `forms`, `arch/react-query-props`, an `@orpc/*` ban, the router only through `link.tsx` (`ClientOnly` allowed) and frontend client services. In a project with a contract package, a TanStack or Next app imports the contract's root entry as types only. A UI kit with the `effect` group bans the other workspace packages.
- `effect` group: `code` option (default `true`); with `false` only the project style runs (`typescript/consistent-type-assertions`, `eslint-js/max-len`) and the two Effect packages are not needed. A React package or framework app that depends on `effect` gets `effect: { code: false }`.
- `effect` group: loads `eslint-plugin-regexp` (`flat/recommended`), `eslint-plugin-de-morgan` (`recommended`) and `eslint-plugin-sonarjs` (`sonarjs/super-linear-regex`) when each is installed; all three are optional peer dependencies.
- Every unit with the `effect` group on, in either mode (detected for a workspace that depends on `effect`), and `recipes.effect` ban the `effect` root, `zod`, `ts-pattern` and `dayjs` imports; `effect: false` drops them.
- `arch/code-delegate`: a handler (a function passed to a call ending in `methods`, default `handler` and `effect`) only reads its services, makes at most `max` (default `1`) yielded or awaited calls and returns. Any other statement, a call past `max`, a ternary and a nested function are reported. `reads` (default `['Effect.serviceOption']`) names calls that read a service. The Effect server conventions turn it on for `rpc`.
- `arch/react-query-props`: the data function given to a query hook (`hooks`, default `useQuery`, `useMutation`, `useInfiniteQuery`, `useSuspenseQuery`) under one of `functions` (default `queryFn`, `mutationFn`) is a prop of the enclosing component or hook, or a function that calls one; options that are not an object literal, or hold a spread, are reported. The frontend package conventions turn it on.
- `arch/files-exports`: `stem: 'folder'` reads the domain from the folder the file is in (`supplier-order/` gives `SupplierOrder`), and `singularize: 'trailing-s'` drops a trailing `s` from the domain's last word (`automatic-orders` gives `AutomaticOrder`). Defaults unchanged.
- `arch/types-inline`: `variables` (variable and class property annotations), `assertions` (`as` and `satisfies`) and `arguments` (type arguments of calls and `new`), each default `false`; `functions` and `min` apply to them too.
- `arch/types-declarations`: `modules` (default `false`) allows a `type` or `interface` inside `declare module '…' {}` or `declare global {}`.
- `arch/code-trivial-functions`: `defaults` (default `true`); with `false`, the file's default export is not checked, whether a named declaration, an anonymous function or a name exported as default below its declaration.

### Changed

- **Breaking:** `arch/backend-orpc-output` has no `composers` option. `.output(X)` passes when `X` is a named schema or a plain function called with one (`paged(Order)`, `eventIterator(Order)`); a member call (`z.array(Order)`), a nested call, an inline object and no argument are reported. `'arch/backend-orpc-output': 'error'` is complete.
- **Breaking:** `arch/backend-sql-like` requires no option: `methods` defaults to `['like', 'ilike']`, `sanitizers` to `['escapeLikeWildcards']` and `operators` to `['where']` (was `[]`), so `'arch/backend-sql-like': 'error'` is complete and setting one option keeps the others.
- **Breaking:** the strict layout name check follows the `layout.files` list of the folder a file is in: a name listed on `apps/server` is no longer allowed in another app. It leaves out `*-action.*.ts` and `*-query.*.ts` files only while the list holds those names. Its message is now `Domain files use one of: <names>. Add a name to layout.files.`
- **Breaking:** a folder set to a recipe (as is or spread) no longer merges with the recipe detection picked; `'.'` keeps its `framer-motion` ban. A hand-written folder still merges.
- **Breaking:** detection picks `effect` for a workspace that depends on `effect` and is not a framework, desktop or React package; with a backend package or a `domains/` folder it is a backend in Effect style (the `backend` recipe with `effect` over it) and keeps every backend check.
- **Breaking:** a React package with `pages/` or `link.tsx` (or `link.ts`) in its source is detected as `react`, not `ui`, wherever it lives, and gets a flat `services/` when it holds more files than folders; `pages/` and the link file also make a React package without `components/` count.
- `.agents` is detected: it gets the `cli` recipe with the default quotes and semicolons, whatever the root sets.
- The `backend` recipe turns on the `orpc` group; it still checks only `orpc.public`, which defaults to `<backend source>/rpc/api/**` when that folder exists. `orpc: false` turns it off.
- The `basics` group gives a Next app's `app/**/{layout,page,default}.tsx` files `arch/code-trivial-functions` with `defaults: false`, so their default export may be trivial. Lines like `'src/app': { rules: { 'arch/code-trivial-functions': ['error', { …, allow: '^(RootLayout|CatchAllPage)$' }] } }` and `'src/app/default.tsx': { rules: { 'arch/code-trivial-functions': 'off' } }` can go; they still win when kept.
- **Breaking:** the `effect` group's `width` defaults to 140 (was 160).
- **Breaking:** the `effect` group sets `typescript/consistent-type-assertions` (`assertionStyle: 'never'`), `eslint-js/max-len` at its width, `arch/code-object-params` (`all: true, services: true`), `arch/code-switch` ("Branch with Match.") and turns `arch/naming-exports` off.
- `boundaries-deny` and `files-externals` globs: a `*` inside `!(…)` matches within the segment, so `!(*.layer.ts)` is any segment not ending in `.layer.ts`.

### Removed

- **Breaking:** the preset's `layout.suffixes` option; setting it throws ``Unknown option `layout.suffixes`.``
- **Breaking:** the preset's `backend.writes` option; setting it throws ``Unknown option `backend.writes`.`` Query files still may not call `insertInto`, `updateTable`, `deleteFrom`, `mergeInto`, `replaceInto`, `dispatch` or `send`.
- **Breaking:** the preset's `sql.sanitizers` option; setting it throws ``Unknown option `sql.sanitizers`.`` `sql` takes `true`, `false` or `'warn'`.
- **Breaking:** the preset's `forms.resolver` option; setting it throws ``Unknown option `forms.resolver`.`` `forms` takes `true`, `false` or `'warn'`.
- **Breaking:** the preset's `externals.packages` option; setting it throws ``Unknown option `externals.packages`.`` `externals` takes `true`, `false` or `'warn'`; the `externals` list stays exported.
- **Breaking:** the preset's `orpc.composers` option; setting it throws ``Unknown option `orpc.composers`.``

### Fixed

- Migration numbers read a dated prefix whole (`2026-11-12`, with optional `-HH`, `-mm`, `-ss` parts), so two dated migrations of the same year are no longer duplicates; other names read as before.

## 0.12.6

### Added

- `arch/effect-layers`: one layer per line in `Layer.mergeAll(...)` and in the layer arrays of `Effect.provide`, `Layer.provide` and `Layer.provideMerge`, from `min` items (default `2`). `merge: { callees, min }` and `provide: { callees, min }` set each side; `indent` sets the fix. The fix changes only whitespace. The `effect` group enables it.
- `arch/effect-merge-pipe`: a multi-line `Layer.mergeAll(...)` is named before it is piped: no `.pipe(` on it and not the first argument of `pipe(...)`. `merge`, `pipe` and `methods` options. Reports only. The `effect` group enables it.
- `arch/effect-values-first`: values come before helpers and methods, at file level and inside each top-level function or Effect builder. `builders` and `pinned` options. The `effect` group enables it.
- `arch/effect-layer-file`: a layer file exports `layer` built with Layer from one Effect named `make`; other layers are local `layer<Role>`. `layer`, `make`, `prefix`, `builders`, `layers`, `services` and `constructors` options. Not in a group; scope it to layer files.
- `arch/effect-schema-first`: a types file declares Schemas, kept interfaces, `declare module`, then type aliases, with `typeof X.Type` aliases in Schema order and data interfaces made Schemas. `member`, `keep`, `runtime`, `rows` (off by default), `order` (the section order) and `derived` (`first`, `sorted`) options. Not in a group; scope it to types files.
- `arch/types-duplicate`: reports an interface, object type alias or struct Schema with the same members as an earlier one. `structs` and `min` options.
- `arch/schemas-local`: `imports: false` reports constructions only; `values: true` keeps a construction inline when it reads a parameter or local.

### Changed

- **Breaking:** the `effect` group turns on every rule from `@effect/tsgo`'s `correctness`, `antipattern`, `effectNative` and `style` presets and `@opsydyn/oxlint-effect`'s `recommended` rules, and turns off the oxlint-effect rules that contradict its own or flag common Effect idioms, plus test and entry relaxations; new `entries` option (globs) for entry files that provide their own layers. It now needs both packages (optional peer dependencies) and fails with the install command when one is missing; lint runs through `effect-tsgo`.

## 0.12.5

### Added

- `arch/layout-object`: `join` option (`{ max, keep? }`). A split object with fewer than `min` properties goes on one line when it fits in `max` columns, every property is one line and none holds an object, array or function, and it has no comments. `keep` lists callees (such as `object` for `z.object`) whose object arguments stay split. `join` follows `scope`. Unset, the rule is unchanged.
- `arch/layout-jsx-attributes`: `join` option (`{ max }`). A split tag with fewer than `min` attributes goes on one line when it fits in `max` columns, every attribute is one line, its name and type arguments are one line and it has no comments. Unset, the rule is unchanged.
- `arch/layout-ternary`, `arch/layout-call-arguments`: `indent` accepts `'tab'` like the other layout rules.
- `arch/code-branch-once`: `min` option (default `2`), the smallest number of ternaries on one subject that is reported.
- `arch/tests-concurrent-db`: `fixtures` (default `['db']`) and `callees` (default `['test.concurrent']`) options name the shared fixtures and the concurrent test callees.
- `arch/tests-modifiers`: `modifiers` option (default `['only', 'skip', 'todo']`) replaces the reported modifiers.
- `arch/tests-titles`: `modifiers` option (default `['only', 'skip', 'concurrent', 'sequential', 'todo', 'each', 'for']`) replaces the modifiers whose titles are checked; add `'fails'` to check `test.fails` titles.
- `arch/boundaries-rpc-database`: `methods` option replaces the reported query-builder methods (default `selectFrom`, `insertInto`, `updateTable`, `deleteFrom`, `mergeInto`, `executeQuery`).
- `arch/types-service`: `suffix` (default `'Service'`) and `factory` (default `'make'`) options for the allowed `XService = ReturnType<typeof makeXService>` alias; the message names the configured suffix.
- `arch/comments-code`: `why` also takes a string that replaces the `Why:` prefix, such as `'NOTE:'` or `'NOTE: '`; continuation lines follow it.
- `arch/files-domain-constants`: `pattern` option (default `'^[A-Z][A-Z0-9_]+$'`) names the constants to report. `folders` (default `['services']`), `roles` (default `['action', 'query']`) and `file` (default `'{domain}.constants.ts'`) set the file the message points to.
- `arch/files-externals`: `files` option (default `'^(?:vite|next)\.config\.[cm]?[jt]s$'`) names the config files that are checked.
- `arch/react-props`: `suffix` option (default `'Props'`) for the props interface name.
- `arch/boundaries-imports`: `surfaces` option (default `['service', 'client', 'server', 'rsc', 'utils']`) names the public surface file suffixes.
- `arch/boundaries-tanstack`: `renderers` option (default `['renderServerComponent', 'renderToReadableStream']`) names the RSC renderers that need a server boundary.
- `arch/boundaries-next`: `serverHooks` option (default `['useId', 'use']`) names the hooks server and RSC modules may use.
- `arch/backend-registry`: `file` option (default `'{folder}.service.ts'`) names the service file each domain folder needs.

- `arch/layout-call-arguments`: `join.items` option (default `2`) sets how many one-line items `join` puts on one line; while `split` is on it stays below `min`.
- `arch/files-components-only`: `filename: 'each'` checks that every component starts with the file name; the default `true` still lets one exact match or a shared prefix cover the file.

### Changed

- `arch/layout-call-arguments`: `join` counts a kept trailing comma toward `max`.

### Fixed

- `arch/layout-call-arguments`: with `min: 2` and `split` on, `join` no longer joins a two-argument call that `split` breaks again.
- `arch/tests-concurrent-db`: a fixture destructured with a string key, like `({ 'db': database })`, is reported.
- `arch/code-paired-call`: an import alias counts only where it resolves to the import, so a local `r` shadowing `import { required as r }`, or a method `form.r()`, no longer satisfies `required`.
- `arch/code-traced`: an untraced value exported by name, like `export { send }` or `export { send as deliver }`, is reported.
- `arch/naming-declarations`: declarations inside a loop body, like `for (;;) { const wrong = 1 }`, are checked; only the loop header stays exempt.
- `arch/naming-exports`: an aliased export is checked by its exported name, so `export { invoiceX as bad }` is reported.
- `arch/tests-concurrent-db`: a computed key, like `({ [db]: value })`, is no longer reported.
- `arch/code-inline`: a const is no longer reported when a call, assignment or other side effect sits between it and its one read.
- `arch/schemas-local`: the import check follows references to the imported binding, so a property key or a shadowing parameter named `z` no longer marks a `z.config` import as a runtime import.

## 0.12.4

### Added

- `effect` preset group and `recipes.effect`: layout and code rules for Effect code, opt-in. It turns off `arch/code-trivial-functions`, which reports Effect functions written as one pipe. Options: `width` (line width for the layout rules, default `160`), `exports` (files whose exports must be traced) and `skip` (service names left untraced).
- `arch/layout-call-arguments`: `hug`, `join` and `split` options. `hug` keeps a multi-line call either hugging its last callback, object or array or one argument per line; `join` puts a short split call or parameter list on one line; `split: false` turns the `min` check off. Defaults are unchanged.
- `arch/layout-ternary`: `branch` option reports a ternary branch longer than `max` lines; `fit: false` turns the join and split checks off. Defaults are unchanged.
- `arch/layout-items`: a multi-line object or array puts each item on its own line.
- `arch/layout-call-depth`: calls nested more than `max` deep on one line.
- `arch/layout-arrow-body`: an arrow body starts on the arrow's line when it fits.
- `arch/layout-pipe`: no `).pipe(` after a multi-line call, and no multi-line call inside a pipe step.
- `arch/code-inline`: a one-line const read once is inlined; a top-level const that only wraps one call or arrow is inlined at each use.
- `arch/code-branch-once`: a member compared to strings in several ternaries in one file.
- `arch/code-function-nesting`: functions nested more than `max` deep.
- `arch/code-yield-argument`: a `yield*` passed straight into a call or member access.
- `arch/code-justified-call`: listed calls need a `// SAFETY: <why>` comment on the line above.
- `arch/code-traced`: exported functions and service methods built with an untraced helper (`Effect.fnUntraced` by default).

### Fixed

- Preset detection: a `migrations/` folder under `tests/` or `test/` keeps test file names. Migration tests can mirror their source (`tests/database/migrations/003-products.test.ts`) instead of getting the numbered migration name rule.

## 0.12.3

### Fixed

- Preset: Expo apps skip the DOM SVG rules (`svg-jsx/*`). React Native and Skia props such as `<Path style="stroke">` are not CSS strings, and the rule's autofix crashed on them.

## 0.12.2

### Added

- Preset: folder key `services` names an app's or package's service folder inside `source` (default `services`). An app or backend without `services/` uses `lib/` as its service folder, so a flat `lib/` gets the same layout, naming, import-boundary and registry checks; next to `services/`, `lib/` stays portable helpers. `arch/boundaries-imports` gets the matching `services` option.

### Fixed

- `arch/schemas-local` no longer reports `z.config(...)` and zod's error formatters (`prettifyError`, `treeifyError`, `flattenError`, `formatError`), or an import used only for them; they build no schema. The new `calls` option sets that list.

## 0.12.1

### Changed

- Preset: tests live in a `tests/` (or `test/`) folder. A `*.test.*` or `*.spec.*` file inside a unit's source is reported by `arch/files-restricted`.

### Fixed

- Preset detection reads `pnpm-workspace.yaml` (block or flow lists), workspace globs with `*` anywhere, `**`, `{a,b}` and `!exclude`, and peer dependencies (a UI package with React as a peer is `ui`). Packages and service domains named like output folders (`build`, `public`) are no longer skipped.
- Preset detection keeps a root app's or backend's recipe next to its workspace packages (when the root has its own source folder), gives a single root package its recipe (`library` included), and keeps the root unit next to a detected `scripts/` CLI. A folder with its own `package.json` is a unit with its own kind, also when nested in another workspace or listed through a `*` key, instead of inheriting the root app's kind.
- Preset: a unit without `src/` uses its own folder as source (a workspace Next app with `app/` at the package root).
- Preset detection honors a configured `source`, `backend.registry` file or `false`, expands `*` keys (with exact keys beside them, which also inherit the wildcard's `source`) before adding conventions, and understands import maps such as `"#/*": "./src/*.ts"`, `"#/*.ts": "./src/*.ts"`, exact and conditional entries.
- Preset detection: a service may import its own domain's operations; other domains stay banned through one `!(domain)` pattern per domain, and a ban you configure yourself is never lifted. A web app's or package's own aliases that overlap the backend's (`#/*`, `#/lib/*`) are no longer banned.
- Preset detection skips broken symlinks, follows symlinked folders, and drops conventions inside a `false` folder or for a group a parent sets to `false` (an exact key beats a `*` key at the same depth, and an exact key that revives a unit under a `false` wildcard keeps its conventions), instead of throwing.
- Preset: folder keys accept dots (`packages/my.lib`, `.agents`), and `apps/web/` or `./apps` match the detected `apps/web` and `apps`.
- Preset: nested group options merge with the inherited ones (`tests.mocking: { allow: [] }` keeps the parent's `preset` and `deny`, also when the parent used the `'strict'` shorthand).
- Preset: the registry file is exempt from the domain layout and its file and folder name checks; test files skip the domain, operation and frontend runtime file name checks (the `tests/` check below reports them once); operation files in `actions/` and `queries/` keep the single-export check; `layout.strict` accepts `.rsc.tsx`.
- Preset: Tailwind stylesheet detection ignores comments, strings and plugins such as `tailwindcss-animate`, accepts `@import url("tailwindcss")` with or without quotes, and follows symlinked folders.
- Preset: `dist`, `build`, `coverage` and `.output` are ignored at the project root and at each unit's root, not at any depth, so a `services/build/` domain is linted.
- `arch/boundaries-deny` import globs accept `!(a|b)`: one path segment that is none of the names.
- Preset: `layout.strict` checks domain file names at any depth under `services/<domain>/`, so a nested or misnamed file (`order/queries/order-query-list.ts`) is reported for its name, not only its folder. `layout.operations: 'folders'` keeps its own `actions/` and `queries/` names.
- Preset detection: a `next` or `vinext` dependency wins over a leftover `@tanstack/react-start` one.
- Preset detection: a package with `services/<domain>/<domain>.service.ts` gets the `backend` recipe without a backend framework dependency.
- Preset: `services/**/*.rsc.{ts,tsx}` files and frontend operation files (`*-action.*.client.ts` and the other runtime suffixes) keep the export prefix check next to their name pattern or template. Since 0.12.0 the later override replaced it; 0.11 ran both.
- `dillon-anti-slop/no-shape-in-symbol-names` reports only names you declare: not another API's property (`schema.shape`, `record.shape = 1`), a renamed destructured property or import, a qualified type read, a JSX member or attribute, or a renamed re-export from another module. A shorthand property reports once.

## 0.12.0

### Breaking: rebuilt package

- Every owned rule is now `arch/<family>-<subject>`; the `modules` plugin is gone. Update configs and `oxlint-disable` comments with the table below. Old IDs are not aliased: an old ID in a disable comment no longer suppresses anything.
- Entry points: `oxlint-plugin-arch` (rules), `oxlint-plugin-arch/preset` (`preset`, `recipes`, `templates`, `PresetError` and the option types) and `oxlint-plugin-arch/dillon-anti-slop`. The `presets/*` and `rules/*` subpaths are removed.
- Selector rules (`code-switch`, `code-double-negation`, `naming-types`, `types-local-alias`, `react-empty-effect`, `react-dynamic-classes`, `boundaries-rpc-database`, `tests-concurrent-db`) accept an optional `message` option.
- The preset is `preset({ root, folders })`: folders map to groups, nested folders inherit and refine, recipes and templates hold shared defaults. `reactModulesPreset`, `nextReactModulesPreset`, `tanstackStartReactModulesPreset`, `architecture`, roles, `policies`, `ruleSeverities` and `ruleExclusions` are removed; see the option table below. Expo apps get an `expo` group. `naming-shape` in the preset is replaced by `dillon-anti-slop/no-shape-in-symbol-names`. Invalid folders and options throw `PresetError`.
- Rule options use one short vocabulary (`allow`, `deny`, `min`, `max`, `message`, ...); see the rule option table below. Old option names are not aliased and fail schema validation. Defaults are unchanged. Rule behavior and messages are otherwise unchanged apart from the fixes under Fixed (two messages that named an option now name the new one); checked by running the 0.11 rule tests against the new rules, and by linting two consumer monorepos with equivalent folder configs.
- Merged rules: `naming-export-prefix`, `naming-export-pattern` and `naming-export-template` are now `naming-exports`, one check per option object (`mode: 'prefix' | 'pattern' | 'template'`), so several checks can share a file: `['error', { mode: 'prefix' }, { mode: 'pattern', pattern: '^use[A-Z]' }]`. `allDeclarations: true` → `scope: 'declarations'`, `allFunctions: true` → `scope: 'functions'`, `naming-export-template`'s `mode: 'all' | 'some'` → `match`; the other options follow the rule option table. `files-factory` is now `files-exports` with `factory` (its `allDeclarations: true` → `scope: 'declarations'`; `names` is no longer required). `comments-members` is now `comments-code` with `members: 'only'` (`'also'` adds member checks to the normal ones). `naming-shape` is removed; use `dillon-anti-slop/no-shape-in-symbol-names`. `code-switch` now defaults to `'Avoid switch statements.'`. Message IDs and texts are unchanged, apart from the fixes under Fixed.
- Docs: `docs/folders.md`, one page per group in `docs/groups/`, one page per rule in `docs/rules/`, `docs/vendor.md` and `docs/plugin-only.md`. The README group and rule tables are generated (`bun run docs`).
- New `arch/copy-dashes`: reports em dashes in strings, template text and JSX text. On in the preset as `style.dashes`.
- React plugins, `oxlint-tailwindcss` and `@shadcn/lint` are optional peer dependencies, loaded only when a folder turns on their group; a missing one throws `PresetError` with the install command.
- `bun run bench <repo>` times every rule against a consumer repo and prints the slowest.
- Architecture checks that needed vitest tests are now lint:
  - `deny` group (on, empty): per-folder `imports` and `calls` bans, inherited and merged down the tree, via the new `arch/boundaries-deny` (static, re-export and literal dynamic imports).
  - `externals` group (on): new `arch/files-externals` checks `ssr.external` in `vite.config.*` and `serverExternalPackages` in `next.config.*` against `package.json`; `externals` exports the default must-stay-external list.
  - `backend.registry`: new `arch/backend-registry`, every `services/<domain>/` has `<domain>.service.ts` and is listed in the registry file. `backend.writes`: methods query files may not call (Kysely writes by default).
  - `layout.strict` (closed set of domain file roles), `layout.operations: 'folders'` (`actions/` and `queries/` with `make…` factories), `layout.service` (allowed `.service.ts` exports).
  - `naming.files` and `naming.exports` take a regex for the folder; `naming.unique` keeps a file name part unique per folder (migration numbers), via the new `unique` option of `arch/naming-file`.
  - `tanstack` keeps `@tanstack/react-start/rsc` in `services/*.rsc.{ts,tsx}`; `expo` checks Expo Router file names and keeps route files free of helpers.
  - Folder `rules` take `[level, options]` as well as a level.

| Old preset option | New |
| --- | --- |
| `tanstackStartReactModulesPreset(...)` | `preset({ root, folders })` |
| `architecture: { 'apps/web': 'web' }` | `folders: { 'apps/web': recipes.tanstack }` (`recipes.next`, `recipes.expo`) |
| role `server` / `runner` | `recipes.backend` |
| role `packages` | `recipes.library` (`'packages/*'` for a folder of packages) |
| role `scripts`, `cliFiles` | `recipes.cli` on the folder |
| entry `layout: { services: 'flat' }`, `sourceDir` | folder `layout: { services: 'flat' }`, `source` |
| `framework` | the `tanstack` / `next` / `expo` group on the folder |
| `severity` | folder `severity` |
| `ruleSeverities`, `ruleExclusions` | folder `rules: { 'arch/x': 'warn' \| 'off' }` |
| `policies: { x: false }` | the group set to `false` on the folder |
| `ignorePatterns` | the folder set to `false` |
| `formatting.semi`, `formatting.quotes` | `style.semicolons`, `style.quotes` |
| `limits.maxFileLines`, `maxTypeFileLines`, `maxFunctionComplexity` | `limits.lines`, `limits.types`, `limits.complexity` |
| `modules.customFileRoles` | `layout.suffixes` |
| `modules.migrationFiles` | the migrations folder with `layout: false` |
| `modules.colocatedTypeFiles` | `types.colocated` |
| `imports.backendEntryPoints`, `aliases`, `internalSortPatterns` | `backend.exports`, `imports.aliases`, `imports.internal` |
| `orpc.publicProcedureFiles`, `outputSchemaComposers`, `clientOwnerFile` | `orpc.public`, `orpc.composers`, `orpc.client` |
| `sql.likeSanitizers`, `forms.schemaResolver` | `sql.sanitizers`, `forms.resolver` |
| `react.compiler`, `react.componentProps` | `react.compiler`, `react.props` |
| `tests.profile`, `additionalTestFunctions`, `additionalAssertionFunctions`, `mocking` | `tests.fixtures`, `tests.functions`, `tests.assertions`, `tests.mocking` |
| `tanstackStart.*` / `next.*` server, client, computed imports | `tanstack` / `next` group `server`, `client`, `dynamic` |
| `tailwind.cssEntryPoint(sByRoot)`, `rootFontSize` | folder `tailwind.css`, `tailwind.rem` |
| `shadcn.ui`, `shadcn.components` | `shadcn.ui`, `shadcn.components`; mark UI kit packages with `kit: true` |

| Old ID | New ID |
| --- | --- |
| `arch/call-arguments-multiline` | `arch/layout-call-arguments` |
| `arch/call-array-multiline` | `arch/layout-call-array` |
| `arch/chain-newline` | `arch/layout-chain` |
| `arch/component-props` | `arch/react-props` |
| `arch/declaration-name` | `arch/naming-declarations` |
| `arch/export-file-prefix` | `arch/naming-exports` |
| `arch/export-name-pattern` | `arch/naming-exports` (`mode: 'pattern'`) |
| `arch/filename-export-name` | `arch/naming-exports` (`mode: 'template'`) |
| `arch/filename-match` | `arch/naming-file` |
| `arch/folder-prefix` | `arch/naming-folder` |
| `arch/jsx-attributes-multiline` | `arch/layout-jsx-attributes` |
| `arch/key-value-same-line` | `arch/layout-key-value` |
| `arch/no-comments` | `arch/comments-code` |
| `arch/no-extra-exports` | `arch/files-exports` |
| `arch/no-extra-factory-keys` | `arch/files-factory-keys` |
| `arch/no-file-level-helpers` | `arch/files-helpers` |
| `arch/no-imported-type-alias` | `arch/types-imported-alias` |
| `arch/no-inline-schema-elements` | `arch/schemas-inline` |
| `arch/no-inline-types` | `arch/types-inline` |
| `arch/no-literal-in` | `arch/code-literal-in` |
| `arch/no-local-schema-construction` | `arch/schemas-local` |
| `arch/no-member-comments` | `arch/comments-code` (`members: 'only'`) |
| `arch/no-module-mutable-state` | `arch/code-mutable-state` |
| `arch/no-promise-all-mutation` | `arch/code-promise-mutation` |
| `arch/no-rederive-schema` | `arch/schemas-rederive` |
| `arch/no-restricted-constructor` | `arch/code-constructor` |
| `arch/no-restricted-files` | `arch/files-restricted` |
| `arch/no-restricted-token` | `arch/boundaries-token-owner` |
| `arch/no-runtime-in-types` | `arch/files-types-only` |
| `arch/no-single-use-scalar-schema` | `arch/schemas-single-use` |
| `arch/no-top-level-functions` | `arch/files-no-functions` |
| `arch/no-trivial-functions` | `arch/code-trivial-functions` |
| `arch/no-type-declarations` | `arch/types-declarations` |
| `arch/no-unescaped-like` | `arch/backend-sql-like` |
| `arch/object-multiline` | `arch/layout-object` |
| `arch/only-export-components` | `arch/files-components-only` |
| `arch/only-export-constants` | `arch/files-constants-only` |
| `arch/padding-between-statements` | `arch/layout-padding` |
| `arch/prefer-namespace-type-import` | `arch/types-namespace-import` |
| `arch/require-file-factory` | `arch/files-exports` (`factory`) |
| `arch/require-object-params` | `arch/code-object-params` |
| `arch/require-orpc-output` | `arch/backend-orpc-output` |
| `arch/require-paired-call` | `arch/code-paired-call` |
| `arch/route-surface` | `arch/files-route` |
| `arch/ternary-layout` | `arch/layout-ternary` |
| `arch/test-title-pattern` | `arch/tests-titles` |
| `modules/backend-switch` | `arch/code-switch` |
| `modules/concurrent-db` | `arch/tests-concurrent-db` |
| `modules/domain-constants` | `arch/files-domain-constants` |
| `modules/double-negation` | `arch/code-double-negation` |
| `modules/dynamic-classes` | `arch/react-dynamic-classes` |
| `modules/empty-effect` | `arch/react-empty-effect` |
| `modules/import-boundaries` | `arch/boundaries-imports` |
| `modules/local-type-alias` | `arch/types-local-alias` |
| `modules/memoization` | `arch/react-memo` |
| `modules/next-runtime` | `arch/boundaries-next` |
| `modules/no-unknown` | `arch/types-unknown` |
| `modules/pascal-interface` | `arch/naming-types` |
| `modules/reasoned-directives` | `arch/comments-directives` |
| `modules/rpc-database` | `arch/boundaries-rpc-database` |
| `modules/service-functions` | `arch/backend-service-functions` |
| `modules/service-types` | `arch/types-service` |
| `modules/shape-suffix` | `dillon-anti-slop/no-shape-in-symbol-names` |
| `modules/tanstack-runtime` | `arch/boundaries-tanstack` |
| `modules/test-assertions` | `arch/tests-assertions` |
| `modules/test-modifiers` | `arch/tests-modifiers` |

| Rule | Old option | New option |
| --- | --- | --- |
| `backend-orpc-output` | `handlerMethod`, `outputMethod` | `handler`, `output` |
| `backend-service-functions` | `allowLocalHelpers`, `allowReturnedMethods`, `singleExport` | `helpers`, `methods`, `single` |
| `backend-sql-like` | `allowSanitizedBindings`, `operatorMethods` | `bindings`, `operators` |
| `boundaries-imports` | `fileRoles`, `portableLib`, `publicEntrypoints` | `roles`, `portable`, `entrypoints` |
| `boundaries-next`, `boundaries-tanstack` | `serverImports`, `clientImports`, `allowComputedImportsIn` | `server`, `client`, `dynamic` |
| `boundaries-tanstack` | `rpcClients` | `rpc` |
| `boundaries-token-owner` (and each `restrictions[]` entry) | `allowIn`, `allowPathPatterns` | `allow`, `patterns` |
| `code-constructor` | `checkCalls` | `calls` |
| `code-mutable-state` | `allowNamePattern` | `allow` |
| `code-object-params` | `maxParams`, `allDeclarations`, `serviceMethods`, `allowPattern` | `max`, `all`, `services`, `allow` |
| `code-promise-mutation` | `checkAssignments` | `assignments` |
| `code-trivial-functions` | `allowPattern`, `allowCallees`, `allowAsync`, `checkServiceMethods`, `bannedNames`, `checkGenericGuards` | `allow`, `callees`, `async`, `services`, `deny`, `guards` |
| `comments-code` | `allowWhy`, `allowPatterns`, `allowJsdoc` | `why`, `allow`, `jsdoc` |
| `files-components-only` | `matchFileName`, `trailingRoles`, `allowTypeExports`, `denyTypePattern` | `filename`, `roles`, `types`, `deny` |
| `files-constants-only` | `allowFunctionValues`, `allowTypeExports`, `allowReExports` | `functions`, `types`, `reexports` |
| `files-domain-constants` | `includeData`, `allowServiceMethods` | `data`, `services` |
| `files-exports` | `domainStem`, `trailingRoles`, `roleSeparators`, `allowTypeExports`, `factoryScope` | `stem`, `roles`, `separators`, `types`, `scope` |
| `files-factory-keys` (and each `sets[]` entry) | `factoryPattern`, `requireKeys`, `keySets` | `factory`, `required`, `sets` |
| `files-helpers` | `allowPattern`, `detectComponents`, `hookPattern` | `allow`, `components`, `hooks` |
| `files-no-functions` | `banReExports`, `allowPattern` | `reexports`, `allow` |
| `files-route` | `exportName`, `allowedExports`, `inspectExports`, `bannedHooks`, `banIntrinsicJsx` | `export`, `exports`, `inspect`, `hooks`, `intrinsic` |
| `files-types-only` | `runtimeImports`, `allowImportSources`, `banReExports` | `imports`, `sources`, `reexports` |
| `layout-call-arguments` | `minArguments` | `min` |
| `layout-call-array` | `minElements` | `min` |
| `layout-chain` (`groups[]`) | `minDepth`, `onlyMethods`, `rootPattern` | `min`, `only`, `root` |
| `layout-jsx-attributes` | `minAttributes` | `min` |
| `layout-object` | `minProperties` | `min` |
| `layout-padding` | `returnMinStatements`, `multilineVariables` | `min`, `multiline` |
| `layout-ternary` | `maxLength` | `max` |
| `naming-declarations` | `trailingRoles`, `roleSeparators`, `allowPattern` | `roles`, `separators`, `allow` |
| `naming-exports` | `trailingRoles`, `roleSeparators`, `ignoreTypeExports`, `serviceMethods`, `allowPattern`, `placeholderPattern` | `roles`, `separators`, `types`, `services`, `allow`, `placeholder` |
| `naming-folder` | `stripPrefixes` | `prefixes` |
| `react-props` | `filePrefix` | `prefix` |
| `schemas-inline`, `schemas-single-use` | `structuralMethods`, `allowZodScalars` | `structural`, `scalars` |
| `schemas-local` | `allowIn`, `allowPathPatterns`, `runtimeImportMessage` | `allow`, `patterns`, `importMessage` |
| `tests-assertions` | `additionalTestFunctions`, `additionalAssertionFunctions` | `functions`, `assertions` |
| `tests-modifiers` | `additionalTestFunctions` | `functions` |
| `tests-titles` | `forbid` | `deny` |
| `types-declarations` | `allowPattern` | `allow` |
| `types-inline` | `functionTypes`, `minMembers` | `functions`, `min` |

### Changed

- Preset detection: `preset()` picks each workspace folder's recipe from its `package.json` dependencies, and adds conventions for backend `services/`, `core/`, `rpc/`, `routes/`, `cli/`, `tests/kits/` and `migrations/` folders, web apps and packages. It also detects the Tailwind stylesheet by content (`app.css`, `styles.css`, `globals.css`, ...), the backend registry file, backend entries from `exports`, and flat web services. Your folders merge over the detected ones; `detect: false` turns it off. See `docs/folders.md`.
- New recipes `react`, `desktop` and `ui`; `kit` stays as an alias of `ui`.
- A UI kit without its own stylesheet uses the stylesheet of the web app that depends on it, else the first web app's, and no longer throws when there are several web apps.
- `backend.registry` takes an options object without `file`. A configured `file` skips no service by default.
- `backend.writes` adds `dispatch` and `send`.
- `backend-registry` accepts a singular or plural registry key for a service folder (`order` → `orders`, `category` → `categories`).
- `boundaries-imports`, `boundaries-next` and `boundaries-tanstack` no longer require their root and package options. An omitted `web`, `backend`, `packages`, `backendPackages`, `appPackages`, `entrypoints` or `rpc` defaults to `[]`, and `aliases` to `{}`; configs that set them behave as before.
- Preset: a key inside a `false` folder, `backend.writes` below a backend folder, a non-object group value (`null`, arrays, numbers), folders that disagree on `tailwind.rem` or `shadcn.ui`/`shadcn.components`, and expo `client`/`dynamic` now throw instead of being ignored.
- Preset types: `console` and `kit` take `true` or `false`; expo options are `{ server }` (`PresetExpoOptions`).

### Fixed

- `comments-code` (was `no-comments`): member-comment fixes keep member tokens, separating line breaks and blank lines, skip comments a `disable-next-line` targets, and honor `jsdoc` and `allow`. Removing an inline comment between two spaces leaves one space.
- `layout-chain` skips chains with computed links instead of reporting them forever. `layout-call-arguments` and `layout-object` fixes keep the original trailing-comma presence.
- `types-namespace-import` reports without an autofix.
- `backend-registry`: keys come from top-level objects and factory results (or the one named by `object`), string keys count, a domain without `<folder>.service.ts` is reported on the registry file, and a missing `services` folder is no longer a crash.
- `backend-sql-like`: sanitized bindings resolve by scope, a reassigned top-level binding is not trusted, and every dynamic part of a LIKE value must be sanitized.
- `boundaries-tanstack`: browser globals inside server callbacks are reported in any file; code under `<T>x` casts and non-`declare` enums or namespaces counts as runtime; global lookups no longer scale quadratically.
- `boundaries-tanstack`, `boundaries-next`, `boundaries-imports`: library identities are options with today's values as defaults (`serverPackages`, `clientPackages`, `hookPackages`, `startPackages`, `rscPackages`, `uiPackages`, `publicEnv`); subpaths of server-only and client-only packages match.
- `boundaries-imports`: `export { type X } from` counts as type-only. `boundaries-deny` and `boundaries-rpc-database` match literal computed callees (`console['log']()`), and `boundaries-rpc-database` no longer matches `db[name]()`.
- `files-externals`: subpath externals (`pg/native`) check their package; a list with spreads skips the missing-package check; a malformed nearest `package.json` skips the rule.
- `files-components-only` splits file names only on `-` and `.` again (`user_card.tsx` → `User_card`). `naming-exports` pattern mode treats an empty pattern as match-all again.
- `naming-file` takes several option objects; `unique` counts only sibling files its object's `pattern` accepts.
- `files-no-functions`, `code-object-params` and `code-trivial-functions` check `export default` function expressions; `code-object-params` checks a defaulted parameter by its type. `files-no-functions` no longer reports type-only re-exports. `files-exports` checks an aliased export (`export { local as useInvoiceQuery }`) by its exported name. `schemas-inline` names the namespace actually called.
- Preset: a folder's `naming.files` and `naming.unique` add to the built-in file checks instead of replacing them; invalid `naming` regexes and `layout.operations` below an app or package folder throw `PresetError`; `backend.registry` works for a root-level backend and takes `object`.
- `bun run bench` resolves plugins from the consumer's config.
- `boundaries-tanstack` reports static server imports used inside explicit client callbacks even in `.server.ts` files.
- `layout-call-arguments` reports incorrect layouts with comments or unsafe argument ranges without offering an autofix.
- `comments-code` removes horizontal padding around inline comments after opening parentheses, producing `foo(1)` from `foo(/* note */ 1)`.
- Export-name rules (`naming-exports`, `files-exports` and others) read every name in a destructured export (`export const { a, b } = source`) instead of reporting `<anonymous>`.
- `files-exports` factory mode checks an aliased export by its exported name, and reports aliased exports at the export specifier.
- `files-no-functions` also allows `export type * from` and `export { type A } from`.
- `files-factory-keys` checks returned objects wrapped in `as const`, `satisfies` or `!`.
- `bun run bench` shows Oxlint startup errors, works when no JS rule ran, removes its temp files and resolves symlinked repo paths.
- `bun run build` clears `dist/` first, so local packs no longer ship stale modules.
- Preset: when `'.'` is an app, backend or CLI it stays a unit; a top-level key becomes its own unit only when it sets `tanstack`, `next`, `expo`, `backend` or `console`, and a `console` key beside a root app is a CLI rather than an inherited app.
- Preset: `imports.aliases` and `imports.internal` apply to the folder that sets them; two apps with their own `@/` alias no longer share the last one (`arch/boundaries-imports`, `arch/boundaries-tanstack`, `arch/boundaries-next`, import sorting).
- Preset: a folder `severity` now also sets the level of the common rules in that folder, and `no-console` inherits `severity` from parent folders.
- Preset: an exact key beside a `false` `*` key (`'packages/*': false, 'packages/ui': {...}`) is linted instead of ignored.
- Preset: a `naming.files` pattern in a folder adds to the `layout.strict` domain file check instead of replacing it.
- Preset: `root` resolves through symlinks, so absolute option paths match the file paths Oxlint reports.
- `tests-assertions` finds the test callback before a trailing timeout or after an options object, so `test('x', () => {}, 1000)` is reported and its assertions are no longer flagged as standalone.
- `tests-assertions` no longer follows a helper binding that is reassigned after its declaration.
- `tests-assertions` tracks renamed `test`, `it` and assertion imports from `bun:test`.
- `tests-concurrent-db` only reports `db` destructured from the `test.concurrent` callback's context (its parameter, or the parameter destructured in the body), not unrelated local `db` patterns or nested callbacks.
- `tests-modifiers` reports `.only`, `.skip` and `.todo` after `skipIf()`, `runIf()` and `if()` builders.
- `types-imported-alias` ignores an alias whose target is its own type parameter (`type Identity<T> = T`), and no longer resolves `export { X } from './other'` against a local alias named `X`.
- `react-memo` resolves the member root binding, so a local or parameter named `React` no longer counts as React.
- `dillon-anti-slop/no-widen-then-assert` resolves identifiers through their scope instead of scanning every scope's references, removing quadratic work on files with many assertions.
- `naming-exports` template mode checks an aliased export (`export { create as makeReportActionCreate }`) by its exported name.

## 0.11.0

- `modules/no-unknown` allows `unknown` on the narrowed parameter of a type guard (`function isAppError(error: unknown): error is AppError`) and on the error parameter of a catch callback (`catch: (error: unknown) => E`, `.catch((error: unknown) => …)`). Other uses still fail. This applies to every root.
- `arch/no-trivial-functions` no longer reports type guards with a predicate return type as pass-through wrappers. Banned names and structurally generic guards are still reported.
- Package schemas: construction is allowed only in `types/**`. Package `*.types.ts` files outside `types/` are reported again (fix: move them to `src/types/`), matching `arch/no-restricted-files`.
- Hook filenames accept a React Native platform suffix: `use-chat-draft.web.ts`, `.native.ts`, `.ios.ts` and `.android.ts`. This applies to web roots and packages.
- A UI kit outside every web root, resolved from `shadcn.ui`, gets the Tailwind checks. Its stylesheet is `tailwind.cssEntryPointsByRoot` for the kit's package folder or architecture root, otherwise the one stylesheet the web roots share. With several web stylesheets and no entry, the preset throws and names `cssEntryPointsByRoot`.

| Fix | Rules |
| --- | --- |
| Auto-fix (`--fix`) | `tailwindcss/*` sort, canonical, shorthand and whitespace rules on a kit package |
| Move | `arch/no-local-schema-construction` in package `*.types.ts` outside `types/` (to `src/types/`) |
| Reshape | `tailwindcss/no-conflicting-classes`, `tailwindcss/no-deprecated-classes` on a kit package |

## 0.10.0

**Breaking:** `packages` roots now get the app rules. Until now they only got the shared baseline (formatting, imports, stock TypeScript/JavaScript rules and `modules/import-boundaries`), so expect new errors in package `src` folders.

- A packages root with its own `package.json` is one package. Without one, each child folder is a package, so `packages: 'packages'` covers every `packages/*/src`. Per-package entries keep working. Files outside `src` keep the baseline only.
- Every package file gets the app-wide rules: `arch/no-comments` (with the stricter `*.types.ts`/`*.constants.ts` variant), the `typeSafety` set (including the `dillon-anti-slop/*` rules), `arch/no-type-declarations`, `arch/no-local-schema-construction`, `arch/no-rederive-schema`, `arch/no-module-mutable-state`, `modules/double-negation`, `arch/no-trivial-functions`, `max-lines` and `complexity`.
- Services, types and file roles in packages follow the server-root rules: `modules/service-functions`, `modules/service-types`, `modules/domain-constants`, `arch/require-object-params`, `arch/no-extra-exports`, `arch/no-inline-types`, `arch/export-file-prefix`, `arch/no-restricted-files`, `arch/no-top-level-functions`, `arch/filename-match`, `arch/filename-export-name`, `arch/folder-prefix` and `arch/no-unescaped-like`. Packages default to the `services: 'domain'` layout, and `layout` keys on a packages root now resolve inside `src`. `entry.*.ts` files stay exempt from `arch/export-file-prefix`, as in server roots.
- React code in packages (`*.tsx`, `components/**`, `hooks/**`) follows the web-root rules: the React, effects, memoization and forms policies, `arch/jsx-attributes-multiline`, `arch/no-file-level-helpers`, `arch/component-props`, `arch/declaration-name`, `modules/local-type-alias`, `modules/pascal-interface`, `arch/only-export-components` and the hook naming rules. The React plugins now load when packages exist, even without a web root.
- Package `types/**` and `*.types.ts` files may construct schemas, like backend `types/**`.
- Never on packages: `modules/backend-switch`, `modules/rpc-database`, `arch/require-orpc-output`, `modules/tanstack-runtime`, `arch/no-restricted-token`, `arch/no-runtime-in-types` and `modules/dynamic-classes`. Routes, Tailwind and shadcn usage rules stay with web roots.
- Rename `shadcn.uiImportPath` to `shadcn.ui` and `shadcn.componentImportSources` to `shadcn.components`, matching the components.json alias names. The old names throw. Migration: `shadcn: { uiImportPath: '@ui' }` becomes `shadcn: { ui: '@ui' }`.
- `shadcn.ui` also selects the UI kit files, which keep the existing kit exceptions (type safety, formatting and layout are still checked). Use a workspace package name (`'@app/ui'` → that package's `src/**`) or a tsconfig `paths` alias (`'@/kit'` → `<root>/src/kit/**`). A value that resolves to nothing throws. When unset, the kit stays `<web source>/components/ui/**`. A UI kit in a package needs `shadcn: { ui: '<package name>' }`; without it, the kit gets the full package rules.

How to fix what the new rules report:

| Fix | Rules |
| --- | --- |
| Auto-fix (`--fix`) | `arch/no-comments`, `arch/jsx-attributes-multiline`, the `react-extra/jsx-*` layout rules |
| Rename | `arch/export-file-prefix`, `arch/filename-match`, `arch/filename-export-name`, `arch/folder-prefix`, `arch/declaration-name`, `arch/export-name-pattern`, `modules/pascal-interface`, `modules/shape-suffix` |
| Move | `arch/no-type-declarations` (to `types/`), `arch/no-local-schema-construction` (to `types/` or `*.types.ts`), `arch/no-restricted-files`, `arch/no-extra-exports`, `arch/only-export-components`, `arch/no-file-level-helpers`, `modules/domain-constants`, `modules/service-types`, `modules/local-type-alias`, `max-lines` |
| Reshape | `arch/require-object-params`, `arch/component-props`, `arch/no-inline-types`, `arch/no-trivial-functions`, `arch/no-module-mutable-state`, `arch/no-restricted-constructor`, `modules/service-functions`, `modules/no-unknown`, `modules/memoization`, `typescript/no-explicit-any`, the `dillon-anti-slop/*` rules, the React and effects rules, `complexity` |

To defer a package, turn single rules off for it: `ruleExclusions: { '<rule>': ['packages/foo/**'] }`.

## 0.9.0

- Add `limits.maxTypeFileLines` (default `1000`): the preset applies this `max-lines` limit to `*.types.ts` files in app roots instead of `limits.maxFileLines`. Other files keep `maxFileLines`.

## 0.8.0

- Add `tests.mocking` to choose which test-double APIs the preset bans in test files: `'modules'` (default, unchanged) or `'strict'`, which also bans `spyOn`, `stubGlobal` and `stubEnv` outside `*.driver.test.ts` and asks for a fake driver. The object form adds `deny` API patterns and per-file `allow` exceptions.
- Add `deny`, `allow` and `checkDestructured` options to `dillon-anti-slop/no-module-mocking`. Invalid API patterns throw. Without options it reports the same calls as before.

## 0.7.0

- Update bundled plugins: `@oxlint/plugins` and `oxlint-plugin-eslint` 1.89, `oxlint-tailwindcss` 1.16, `eslint-plugin-perfectionist` 5.13, `eslint-plugin-tsdoc` 0.5.4 and `@shadcn/lint` 0.2. `@shadcn/lint` now prints a notice when a project's `cn` is older than 0.4 and lints with its bundled `cn` instead.
- Add a `framework` setting per web root (`tanstack-start` by default, or `next` for the App Router) and a top-level default. Add the generic `reactModulesPreset` and `nextReactModulesPreset`; `tanstackStartReactModulesPreset` equals `reactModulesPreset` with the default framework; apart from the `.illustration.tsx` role below, it keeps its previous output.
- For `next` roots, apply App Router route policies to pages, layouts and `route.ts` handlers, default Tailwind to `src/app/globals.css`, and ignore `.next/**` and `next-env.d.ts`. Monorepos can mix TanStack Start and Next web roots in one config.
- Add `modules/next-runtime`: server/client ownership for Next services and lib from file names (`.server`, `.rsc`, `.action`, `.client`) and `'use server'`/`'use client'` directives. Client hooks are rejected in server, RSC and shared modules, named or through a `React` namespace, and `globalThis.window`-style access counts as a bare global. Options: `next.additionalServerOnlyImports`, `next.additionalClientOnlyImports` and `next.computedImportAllowedFiles`.
- Add `allowedExports` and `inspectExports` to `arch/route-surface`. Defaults keep today's behavior.
- Next `route.ts` handlers may export HTTP methods and route segment config such as `generateStaticParams`, also through aliases like `export { handler as GET }`, without `no-file-level-helpers` reporting them. Page-only exports such as `metadata` stay rejected there. Next service roots accept `.action.ts` files.
- Add the `.illustration.tsx` component role for artwork: the shadcn rules allow arbitrary colour, shadow, gradient, background, mask, blur, fill and stroke values there, while type size, tracking, leading, radius and spacing stay on the theme scale. Component contracts and the `components/ui` exemption still apply. `only-export-components` accepts `trailingRoles` so `foo-bar.illustration.tsx` may export `FooBar` as well as the existing `FooBarIllustration`.
- When the architecture has no backend root, Next web `types/` files own schemas: Zod construction is allowed there and `no-runtime-in-types` does not apply. TanStack Start roots and configurations with a backend keep their previous schema policy.
- Add `sourceDir` to web, server and runner architecture entries for code outside `src`, such as a Next app with `app/` at the root (`sourceDir: '.'`). Defaults to `src`.
- Add `formatting: { semi, quotes }` to choose semicolons (`always` or `never`) and quote style (`single` or `double`). Defaults keep today's style.
- Add `ruleSeverities` to set single preset rules to `error`, `warn` or `off` after the global `severity` and policy callbacks. Rules from Oxlint categories, such as `no-debugger`, are set at the top level.
- Add `modules.colocatedTypeFiles` to allow listed type files outside `types/`; they follow the backend `types/` contract.

## 0.6.3

- Add a trailing comma when `object-multiline` splits an object, so the fix agrees with multiline comma rules.

- Add opt-in `ternary-layout` and `call-arguments-multiline` layout rules with configurable thresholds and indentation. Presets remain unchanged.

## 0.6.2

- Export `oxlint-plugin-arch/rules/dillon-anti-slop` and `oxlint-plugin-arch/rules/module-policy` with TypeScript declarations. Resolve the preset's three first-party plugins through public package entry points, without changing rules or policy. Document standalone registration and third-party dependency ownership; verify built exports expose every supporting rule.

## 0.6.1

- Relax the preset's shadcn defaults for stock composition, so strict consumers need no overrides: exact padding groups on `CardContent`/`PopoverContent`, gap and padding on `TabsContent`, and gap on `Tabs`/`HoverCardContent`/`SidebarHeader`/`BreadcrumbList`; exact `truncate` everywhere. Controls such as `Button` stay protected.
- Allow safe-area padding values (`env(safe-area-inset-*)` and `max(--spacing(*),env(safe-area-inset-*))` on padding sides/axes) in `shadcn/no-arbitrary-values`. Literal floors such as `max(1rem,…)` stay rejected.
- Allow the stock Sonner hooks `toaster` and `toast` only in each web root's `components/ui/sonner.tsx`. No new preset options.

## 0.6.0

- Add `tests.profile` (`fixtures` by default, or `standard`), explicit custom test/assertion names, parameterized-test recognition and assertion-based narrowing guidance. Both profiles retain assertion, mock and type-safety checks; fixtures additionally require named fixture/support imports.
- Add explicit `modules.migrationFiles` scopes to exempt framework migration functions from service function/signature and folder-layout conventions without globally ignoring their safety checks.
- Recognize `test.for` titles and configured custom test modifiers; cover profiles and migration isolation with real Oxlint CLI regressions.
- Replace the preset’s native assertion-presence/placement checks with `modules/test-assertions`, covering native and extended tests, called local helpers and static table-row assertion callbacks. Require an assertion in every row; retain errors for standalone assertions, unused helpers and shadowed expectations. Custom assertion DSLs use `tests.additionalAssertionFunctions` or scoped module-rule options.
- Recognize polling/soft assertions without mistaking table builders or asymmetric matchers for assertions. Verify Tailwind fixes converge by file contents rather than assuming exit zero means an unchanged next pass.
- Add `arch/component-props`: every React component with props, exported or local, uses `interface XProps` declared directly above it; inline props always fail. Pass-through components may take a plain `ComponentProps<'tag'>` or `ComponentProps<typeof X>`. `filePrefix` requires local components to carry the file prefix. Enabled in the preset (with `filePrefix`) for `components/**/*.tsx`, excluding `components/ui` and tests; hooks, routes and non-component functions are unaffected. Opt out with `react: { componentProps: false }`, which leaves the other type-placement rules on.

## 0.5.0

- Replace the preset's `eslint-plugin-better-tailwindcss` dependency with `oxlint-tailwindcss` 1.14.0. Preserve seven Tailwind checks, per-root CSS themes and root font size, with shadcn retaining unknown-class and component checks. Consumer rule overrides must use the new `tailwindcss/*` IDs documented in the README. Add real autofix/idempotence coverage; deprecated classes now belong to the dedicated deprecation diagnostic.

- Breaking unreleased preset API cleanup: grouped limits, modules, imports, oRPC, SQL, forms, React and TanStack Start settings; all boolean/callback policies now live under `policies`. Use `severity`, `cliFiles` and `ruleExclusions`; Tailwind/shadcn leaves use explicit names. Old flat preset keys are removed. Rule behavior, defaults, callback order and standalone rule APIs are unchanged.

- Configure per-root folder layouts through role/object architecture entries; keep shorthand defaults, exact flat/domain structure, hook/component naming and layout-derived RPC ownership.
- Permit strictly named public method-only frontend service objects without changing factory-returned APIs; check their trivial wrappers and parameter contracts.
- Add TanStack runtime boundary checks with scoped imported factory recognition, an RPC-owner server-branch exception, direct dependency/global checks and exact-file computed-import customization.
- Expose the existing max-lines ceiling as maxLines (default 400); improve helper, constants, namespace, alias, filename and portable-contract diagnostics with exact-message regressions.

- Web runtime service entries support cohesive public operations with domain-prefixed nested helpers and no private module-level functions. Explicit actions/queries and backend service rules remain strict. Web module data moves to domain-prefixed constants files; real service instances keep their lifetimes.

- Enable `arch/prefer-namespace-type-import` at `max: 3` in the preset imports policy. Add CLI threshold, namespace acceptance, qualified-reference autofix/idempotence, TypeScript and consumer-option regressions plus rule-coverage fixtures.

- Keep every configured frontend library portable: reject app service/API dependencies and foreign domain types, allowing only type-only consumption of a same-root, same-stem contract. Reject app-type re-exports; normalize optional utility stems and resolve relative/configured aliases. Keep backend scopes and existing consumer exceptions intact, with CLI regressions for multiple web roots and domain utilities.

- Replace the unreleased preset's fixed architecture slots with normalized path-to-role mappings supporting multiple apps per role and rejecting overlapping roots. Add explicitly declared concept file roles with full domain-role function prefixes and same-app domain boundaries; public service/utils surfaces reject private re-exports. Retain scope-resolved returned-method support for standalone consumers; backend factories remain strict.

- Enable precise trivial-function detection in the preset: configurable helper names, renamed generic guards and unchanged-argument wrappers; preserve legacy defaults and meaningful transformations.
- Require domain prefixes for private utility/action/query functions with `allFunctions`; keep exact filename matching for exported operations and strict service helper boundaries.

- Allow meaningful imported generic type instantiations; add opt-in camel-case filename placeholders and enable them for preset action/query names.

- Allow standard caller opacity utilities in the preset's shadcn policy; retain bans on other appearance overrides and arbitrary opacity, verified with a real CLI fixture.

- Allow private nested helpers only in action/query operations, require exactly one named function export there, and reject additional type/value/re-exports. Keep module-level helpers and other service scopes strict. Add configurable guidance explaining that `.utils.ts` is reserved for genuinely shared helpers.

- Disable render-time function/object/array/JSX prop bans for React Compiler projects; keep them when `reactCompiler: false`. Allow frontend service constants while retaining backend separation under configurable architecture roots. Keep portable-type and intentional-wrapper exceptions consumer-owned and file-specific.

- Restore missing type-file/helper restrictions and close utility-type, prompt-comment and UI-kit safety/formatting exceptions. Type and constant files reject ordinary and SAFETY comments; constants cannot hide functions.
- Enable unbound-method, catch-callback typing, noninteractive-tabindex and render-time object/function prop checks. Require typed mocks, enforce file-size/complexity limits in tests, and restrict all console methods to configured scripts/CLI or explicit adapter exceptions.
- Compare Crauler's enabled rules, disabled rules, exclusions and options against the baseline; retain its route-handler helper restriction without copying product-specific ignores. Add scope regressions and retain passing/failing fixtures for every enabled preset rule.

- Cover all 475 enabled preset rules, including implicit Oxlint defaults, with positive and negative CLI fixtures. Compare the manifest to resolved configuration and verify fixture discovery so newly enabled rules cannot silently lack coverage.
- Recognize SAFETY comments immediately above exported assertions without allowing comments to leak across statement boundaries.

- Add checked-in valid, invalid and customized preset mini-projects with real CLI diagnostics and a TypeScript-clean baseline. Fix public-entry export naming, domain type filename scopes, intrinsic JSX dynamic classes and TypeScript package import resolution.
- Add opt-in `multilineVariables` padding and `operatorMethods` SQL sanitizer checks without changing either rule's existing defaults. The preset enables both.

- Keep preset entry points under `src/presets`, explicit configuration groups under `src/configs`, and named contracts under `src/types`. Separate plugin loading, architecture resolution and policy composition; remove runtime rule-name classification and nested preset helpers.

- Keep Dillon Mulroy's vendored rules under `src/rules/dillon-anti-slop`, using the `dillon-anti-slop/*` namespace, with upstream attribution and the original MIT license included in the package.

- Verify standalone frontend paths, custom import-alias boundaries, exported Props interfaces, public endpoint scopes and policy switches in preset mini projects. Promote native correctness defaults without repeating their rule entries.

- Add the typed `tanstack-start-react-modules-preset` export with configurable architecture roots, error/warn level, boolean/callback policies, rule-specific exclusions and native Oxlint composition. Include React, effects, Tailwind/shadcn, formatting, module boundaries and supporting safety rules; verify behavior with CLI mini projects. The preset requires Oxlint 1.85+ and its type-aware engine.

- Add `prefer-namespace-type-import` with a configurable named-type-import limit (default 3), module-specific namespace names, and scope-aware autofixes that qualify type references while reporting unsafe rewrites without a fix.

- Options that took one regex string now also take a non-empty list, where any pattern may match: `pattern`, `allowPattern`, `allowNamePattern`, `denyTypePattern`, `hookPattern`, `rootPattern`, `factoryPattern`, `forbid`, and `require`. Single strings keep their behavior.
- `no-type-declarations` `allowPattern` entries starting with `=` or `^=` match a type alias's value (`= ` plus its source text) instead of its name, so `'^= ReturnType<typeof '` keeps factory return types next to their factory. A name pattern that starts with `=` or `^=` is now read as a value pattern.
- Fix `declaration-name` `pattern` with `g` or `y` flags rejecting every name after the first match.

## 0.3.3

Version 0.3.2 was tagged but never published to npm; 0.3.3 contains its fixes.

- Fix `chain-newline` reporting chains that already have one call per line when the root is parenthesized (`(db as TestDb)\n  .insertInto()`), the root spans several lines, or a comment sits between two links.
- Autofix `call-array-multiline` arrays with parenthesized elements, like `Promise.all([(a), (b)])`.

## 0.3.1

- Fix `key-value-same-line` reporting `key: (` values whose parenthesized expression starts on the next line.

## 0.3.0

- Add `no-promise-all-mutation`, `no-literal-in`, and `test-title-pattern` to replace hand-written `no-restricted-syntax` selectors with scope-aware, configurable rules.
- Add `no-module-mutable-state`, `no-restricted-constructor`, and `no-comments` (directives, bundler annotations, and `Why:` comments kept; one-pass autofix that skips JSX comments and directive-adjacent lines).
- Add layout rules `padding-between-statements`, `object-multiline`, `key-value-same-line`, `chain-newline`, `call-array-multiline`, and `jsx-attributes-multiline`. Fixes only change whitespace and are skipped when comments or unusual syntax make them unsafe.
- Extend `no-extra-exports` with regex `patterns`, `no-restricted-token` with multiple `restrictions` and `member` matching, and `require-paired-call` with `pairs`.
- Extend `require-object-params` with `maxParams`, `allDeclarations`, and `allowPattern`; `only-export-components` with `allowTypeExports` and `denyTypePattern`; and `no-extra-factory-keys` with `requireKeys` and `keySets`.
- Extend `no-runtime-in-types` with opt-in `runtimeImports`, `allowImportSources`, and `banReExports`; `no-trivial-functions` with `allowCallees` and `allowAsync`; and `no-inline-types` with `minMembers`.
- All option changes are backward compatible; existing configs keep today's behavior.
- Speed up `declaration-name`, `no-type-declarations`, `no-inline-types`, and `no-promise-all-mutation` by using native visitors and per-file option setup instead of whole-AST JavaScript walks.
- Add `examples/monorepo.oxlint.config.ts`, a strict copy-ready config for `apps/server` + `apps/web` monorepos.
- Remove the `install-oxlint-arch` agent skill and vendored copy; install the npm package instead.

## 0.2.5

- Add `no-inline-types` to require named object and function types in function signatures, with separate parameter, return, and function-type options.
- Add `only-export-constants` to restrict exports to local `const` bindings, with opt-ins for function values, type exports, and re-exports.
- Add `no-member-comments` to remove comments on object/type members while preserving directives and optional `Why:` explanations.
- Document the new rule options and syntax-only limits, extend the full configuration example to all 30 rules, and sync the optional vendored skill assets.

## 0.2.4

- Add `trailingRoles` and `roleSeparators` so `export-file-prefix`, `declaration-name`, and `no-extra-exports` can treat `onchain-utils.ts` like `onchain.utils.ts`.

## 0.2.3

- Add `declaration-name` so selected declarations can follow a file prefix or pattern per glob.
- Add `export-file-prefix` `singularize` so plural filenames accept singular prefixes.
- Add `no-type-declarations` to keep type aliases and interfaces out of matched files.

## 0.2.2

- Publish compiled `dist/index.js` so Oxlint can load the package from `node_modules`.

## 0.2.1

- First npm tarball. Raw TypeScript entry could not load from `node_modules`.

## 0.2.0

First npm release.

- Add `no-trivial-functions`, `no-local-schema-construction`, and `no-single-use-scalar-schema`.
- Add `folder-prefix` `after` so nested folders stay in the filename.
- Add `allDeclarations` on filename/export naming rules.
- Close alias, type-only import, re-export, and `zod/*` edge cases.
- Install from npm with specifier `oxlint-plugin-arch`. Vendoring stays optional.

## 0.1.0

Initial plugin with configurable architecture rules.
