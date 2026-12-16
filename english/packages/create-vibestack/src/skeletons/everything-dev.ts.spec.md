# everything-dev.ts

*Source: [packages/create-vibestack/src/skeletons/everything-dev.ts](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts) · TypeScript · rev `cfc378367a69`*

## Types & Contracts

- **`JsonObject`** *(type)* — Record<string, unknown> · [everything-dev.ts:583](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L583)
- **`ScaffoldEverythingDevOptions`** *(interface)* — readonly `bosInit?: BosInitRunner` · [everything-dev.ts:687–690](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L687-L690)

## Behavior

### `buildCounterSpec(projectName)`

*Takes `projectName` (`string`); returns `string`.*

Returns ``# Counter service A count that a client moves through the app's typed API. Counts are wh…`.

*Source: [everything-dev.ts:22–71](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L22-L71)*

### `buildCounterContract()`

*Returns `string`.*

Returns ``${STORY_CITATION} import { oc } from "@orpc/contract"; import { BAD_REQUEST } from "ever…`.

*Source: [everything-dev.ts:73–98](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L73-L98)*

### `buildCounterService()`

*Returns `string`.*

Returns ``${STORY_CITATION} import type { PGlite } from "@electric-sql/pglite"; import { ORPCError…`.

*Source: [everything-dev.ts:100–168](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L100-L168)*

### `buildCounterLayer()`

*Returns `string`.*

Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

*Source: [everything-dev.ts:170–195](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L170-L195)*

### `buildApiTest()`

*Returns `string`.*

Returns ``${STORY_CITATION} import { Effect } from "effect"; import { describe, expect, it } from …`.

*Source: [everything-dev.ts:197–243](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L197-L243)*

### `buildDriver()`

*Returns `string`.*

Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

*Source: [everything-dev.ts:245–288](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L245-L288)*

### `buildUiCounterRoute()`

*Returns `string`.*

Returns ``${STORY_CITATION} import { useMutation, useQuery, useQueryClient } from "@tanstack/react…`.

*Source: [everything-dev.ts:290–343](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L290-L343)*

### `buildVibestackDoc(projectName)`

*Takes `projectName` (`string`); returns `string`.*

Returns ``# ${projectName}: the vibestack overlay This app's shell (\`bos.app.ts\`, \`api/\`, \`ui…`.

*Source: [everything-dev.ts:345–418](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L345-L418)*

### `overlayFiles(plan)`

The files the overlay adds; a shell that already has one of them is refused rather than overwritten.

*Takes `plan` (`ScaffoldPlan`); returns `Record<string, string>`.*

Returns `{ "spec/index.md": `# Counter service A count that a client moves through the app's typed…`.

*Source: [everything-dev.ts:421–462](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L421-L462)*

### `anchorMissing(release, file, anchor)`

*Takes `release` (`string`), `file` (`string`), and `anchor` (`string`); returns `EverythingDevError`.*

Returns `new EverythingDevError( `everything.dev ${release} changed ${file}, so the counter overla…`.

*Source: [everything-dev.ts:464–468](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L464-L468)*

### `atAnchor(source, anchor, edit, fail)`

`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.

*Takes `source` (`string`), `anchor` (`string`), `edit` (`{ readonly insert: string } | { readonly replace: string }`), and `fail` (`() => Error`); returns `string`.*

Calls `source.indexOf(anchor)` (as `at`), throws `fail()` if `at` is below `0` or `source.indexOf(anchor, at + 1)` is at least `0`, sets `end` to `at + anchor.length`, and returns `"insert" in edit ? source.slice(0, end) + edit.insert + source.slice(end) : source.slice(…`.

*Source: [everything-dev.ts:471–476](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L471-L476)*

### `afterImports(source, line, fail)`

`source` with `line` added after its last top-level import declaration.

*Takes `source` (`string`), `line` (`string`), and `fail` (`() => Error`); returns `string`.*

- Sets `imports` to `[...source.matchAll(/^import\b[^;]*?(?:from\s+)?["'][^"']+["'];[ \t]*$/gms)]`.
- Calls `imports.at(-1)` (as `last`).
- Throws `fail()` if `last` is missing.
- Sets `end` to `last.index + last[0].length`.
- Returns ``${source.slice(0, end)}\n${line}${source.slice(end)}``.

*Source: [everything-dev.ts:479–485](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L479-L485)*

### `patchApiContract(source, release?)`

api/src/contract.ts with the counter's routes spread into the app's router. Already patched: unchanged.

*Takes `source` (`string`) and optional `release` (`string`); returns `string`.*

Returns `source` if `source.includes("./counter/contract")`, sets `fail` to `(anchor: string) => () => anchorMissing(release, "api/src/contract.ts", anchor)`, calls `atAnchor(source, CONTRACT_ROUTER, { insert: " ...counterContract,\n" }, fail(CONTRACT_R…` — `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place. (as `routed`), and returns the result of `afterImports(routed, 'import { counterContract } from "./counter/contract";', fail("imp…` — `source` with `line` added after its last top-level import declaration.

*Source: [everything-dev.ts:490–495](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L490-L495)*

### `patchApiIndex(source, release?)`

api/src/index.ts with the counter's secret, layer and handlers. Already patched: unchanged.

*Takes `source` (`string`) and optional `release` (`string`); returns `string`.*

- Returns `source` if `source.includes("./counter/service")`.
- Sets `fail` to `(anchor: string) => () => anchorMissing(release, "api/src/index.ts", anchor)`.
- Calls `atAnchor(source, INDEX_EFFECT_IMPORT, { replace: 'import { Effect, Layer } from "effect…` — `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place. (as `out`).
- Updates `out = atAnchor(out, INDEX_SECRETS, { insert: COUNTER_SECRET }, fa…`.
- Updates `out = atAnchor(out, INDEX_LAYER, { replace: "return Layer.merge(D…`.
- Updates `out = atAnchor(out, INDEX_ROUTER, { insert: COUNTER_HANDLERS }, f…`.
- Returns the result of `atAnchor(out, INDEX_CONTRACT_IMPORT, { insert: 'import { CounterLive } from "./counter/…` — `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place..

*Source: [everything-dev.ts:532–545](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L532-L545)*

### `patchBosApp(source, release?)`

bos.app.ts with the app's own api and ui workspaces mounted. `bos init --overrides ui,api` from everything-dev 2.0.0-rc.48 leaves out their `path` (fixed upstream in everything-dev#1362, not yet released), so bos would load the parent app's published api and ui: `bos types gen` would read the parent's contract, and `bos dev` would serve an api without the counter. Already mounted: unchanged.

*Takes `source` (`string`) and optional `release` (`string`); returns `string`.*

- Sets `fail` to `(anchor: string) => () => anchorMissing(release, "bos.app.ts", anchor)`.
- Calls `source.indexOf(BOS_APP_API)` (as `api`).
- Sets `apiBlock` to `""` when `api` is below `0`, otherwise `source.slice(api, source.indexOf("\n },", api))`.
- Sets `out` to `/^\s*path:\s*["']api["']/m.test(apiBlock) ? source : atAnchor(source, BOS_APP_API, …`.
- **If** `!/^ {2}ui:\s*(?:UI\()?\{/m.test(out)`:
  - Calls `out.indexOf(BOS_APP_PLUGINS)` (as `at`).
  - Throws `fail(BOS_APP_PLUGINS)()` if `at` is below `0` or `out.indexOf(BOS_APP_PLUGINS, at + 1)` is at least `0`.
  - Calls `out.slice(0, at).split("\n")` (as `lines`).
  - Sets `head` to `lines.length - 1`.
  - **For head > 0 && /^ {2}\/\//.test(lines[head - 1] ?? ""):**
    - Updates `head -= 1`.
  - Calls `lines.slice(0, head).join("\n")` (as `before`).
  - Updates `out = `${before}\n // The app's own UI workspace.\n ui: {\n path:…`.
- Returns `out`.

*Source: [everything-dev.ts:556–572](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L556-L572)*

### `patchVitestConfig(source, release?)`

api/vitest.config.ts running vibestack's test/ beside the shell's tests/. Already patched: unchanged.

*Takes `source` (`string`) and optional `release` (`string`); returns `string`.*

Returns `source` if `source.includes('"test/**/*.test.ts"')`, then returns the result of `atAnchor(source, VITEST_INCLUDE, { replace: 'include: ["tests/**/*.test.ts", "test/**/*…` — `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.

*Source: [everything-dev.ts:577–581](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L577-L581)*

### `isObject(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [everything-dev.ts:585](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L585)*

### `readJsonObject(file, rel, release)`

*Takes `file` (`string`), `rel` (`string`), and `release` (`string`); returns `JsonObject`.*

Calls `JSON.parse(fs.readFileSync(file, "utf8"))` (as `parsed`), throws `EverythingDevError` if `!isObject(parsed)`, and returns `parsed`.

*Source: [everything-dev.ts:587–591](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L587-L591)*

### `biomeJson(value)`

JSON as the shell's Biome formats it: two-space indent, an array of plain values on one line when it fits in 100.

*Takes `value`; returns `string`.*

Returns the result of `json(value).replace(/^( *)("[^"]*": )?\[\n((?:\1 {2}(?:"(?:[^"\\]|\\.)*"|-?[\d.eE+-]+|t…`.

*Source: [everything-dev.ts:594–599](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L594-L599)*

### `patchApiTsconfig(config)`

api/tsconfig.json with test/ and gen/ type-checked, and the .ts-suffixed imports vibestack's generated code uses allowed.

*Takes `config` (`JsonObject`); returns `JsonObject`.*

Sets `include` to `Array.isArray(config.include) ? config.include.filter((entry): entry is string => t…`, sets `compilerOptions` to `config.compilerOptions` when `isObject(config.compilerOptions)`, otherwise `{}`, and returns `{ ...config, compilerOptions: { ...compilerOptions, allowImportingTsExtensions: true }, i…`.

*Source: [everything-dev.ts:602–610](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L602-L610)*

### `composeRootScripts(template, release?)`

Root scripts that wrap the shell's: `spec gen` before its dev, build and deploy; vibestack's checks beside its own.

*Takes `template` (`Readonly<Record<string, string>>`) and optional `release` (`string`); returns `Record<string, string>`.*

- Sets `scripts` to `{ ...template }`.
- **For each `key` in `["dev", "build", "deploy"] as const`:**
  - Throws `EverythingDevError` if `template[key]` is `undefined`.
- **For each `[key, command]` in `Object.entries(template)`:**
  - If `/^(?:dev|dev:.+|build|deploy|start)$/.test(key)` and `command` does not start with `"spec gen && "`, updates `scripts[key] = `spec gen && ${command}``.
- Sets `own` to `{ check: "spec check", gen: "spec gen", accept: "spec accept", new: "spec new", stu…`.
- Sets `kept` to `{ typecheck: "typecheck:bos" }`.
- **For each `[key, command]` in `Object.entries(own)`:**
  - Sets `previous` to `template[key]`.
  - If `previous` is present and `previous` is not `command`, updates `scripts[kept[key] ?? `${key}:bos`] = previous`.
  - Updates `scripts[key] = command`.
- Returns `scripts`.

*Source: [everything-dev.ts:613–644](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L613-L644)*

### `applyEverythingDevOverlay(shellDir, plan, release)`

Lays the vibestack overlay over the `bos init` shell in `shellDir`.

*Takes `shellDir` (`string`), `plan` (`ScaffoldPlan`), and `release` (`string`).*

- Calls `overlayFiles(plan)` — The files the overlay adds; a shell that already has one of them is refused rather than overwritten. (as `files`).
- Finds the matching item in `Object.keys(files)` ((rel) => fs.existsSync(path.join(shellDir, rel))) (as `shipped`).
- Throws `EverythingDevError` if `shipped` is present.
- Sets `edit` to `(rel: string, change: (source: string) => string) => { const file = path.join(shell…`.
- Calls `edit("bos.app.ts", (source) => patchBosApp(source, release))`.
- Calls `edit("api/src/contract.ts", (source) => patchApiContract(source, release))`.
- Calls `edit("api/src/index.ts", (source) => patchApiIndex(source, release))`.
- Calls `edit("api/vitest.config.ts", (source) => patchVitestConfig(source, release))`.
- Calls `path.join(shellDir, "api/tsconfig.json")` (as `tsconfigPath`).
- Calls `fs.writeFileSync(tsconfigPath, biomeJson(patchApiTsconfig(readJsonObject(tsconfigPath, …`.
- Calls `path.join(shellDir, "package.json")` (as `manifestPath`).
- Calls `readJsonObject(manifestPath, "package.json", release)` (as `manifest`).
- Sets `scripts` to `isObject(manifest.scripts) ? Object.fromEntries(Object.entries(manifest.scripts).fi…`.
- Sets `dependencies` to `manifest.dependencies` when `isObject(manifest.dependencies)`, otherwise `{}`.
- Calls `fs.writeFileSync(manifestPath, json({ ...manifest, scripts: composeRootScripts(scripts,…`.
- **For each `[rel, content]` in `Object.entries(files)`:**
  - Calls `path.join(shellDir, rel)` (as `file`).
  - Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
  - Calls `fs.writeFileSync(file, content)`.
- Calls `path.join(shellDir, ".nvmrc")` (as `nvmrc`).
- If `!fs.existsSync(nvmrc)`, calls `fs.writeFileSync(nvmrc, "26.13.0\n")`.

*Source: [everything-dev.ts:647–685](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L647-L685)*

### `scaffoldEverythingDev(plan, options?)`

Scaffolds plan.targetDir (empty) from `bos init` plus the vibestack overlay. Both happen in a staging directory, and the result is copied into the target only once both succeeded: a failure leaves the target as it was.

*Takes `plan` (`ScaffoldPlan`) and optional `options` (`ScaffoldEverythingDevOptions`).*

- Sets `nothingWritten` to `(error: unknown): never => { if (error instanceof EverythingDevError) throw new Eve…`.
- Awaits `stageEverythingDevShell(plan.projectName, options.bosInit ?? runBosInit).catch(nothingW…` (as `staged`).
- **Tries the following:**
  - Calls `applyEverythingDevOverlay(staged.dir, plan, staged.release)` — Lays the vibestack overlay over the `bos init` shell in `shellDir`..
  **If `error (error)` occurs:**
    - Calls `staged.dispose()`.
    - Calls `nothingWritten(error)`.
- **Runs with guaranteed cleanup:**
  - Calls `fs.cpSync(staged.dir, plan.targetDir, { recursive: true })`.
  **Always afterwards:** calls `staged.dispose()`.

*Source: [everything-dev.ts:696–713](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L696-L713)*
