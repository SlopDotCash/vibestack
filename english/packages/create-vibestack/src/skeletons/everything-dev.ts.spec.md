# everything-dev.ts

*Source: [packages/create-vibestack/src/skeletons/everything-dev.ts](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts) · TypeScript · rev `cfc378367a69`*

## Overview

```mermaid
flowchart LR
    patchApiContract["patchApiContract"]
    atAnchor["atAnchor"]
    afterImports["afterImports"]
    patchApiIndex["patchApiIndex"]
    patchVitestConfig["patchVitestConfig"]
    applyEverythingDevOverlay["applyEverythingDevOverlay"]
    overlayFiles["overlayFiles"]
    patchBosApp["patchBosApp"]
    readJsonObject["readJsonObject"]
    scaffoldEverythingDev["scaffoldEverythingDev"]
    patchApiContract --> atAnchor
    patchApiContract --> afterImports
    patchApiIndex --> atAnchor
    patchVitestConfig --> atAnchor
    applyEverythingDevOverlay --> overlayFiles
    applyEverythingDevOverlay --> patchBosApp
    applyEverythingDevOverlay --> patchApiContract
    applyEverythingDevOverlay --> patchApiIndex
    applyEverythingDevOverlay --> patchVitestConfig
    applyEverythingDevOverlay --> readJsonObject
    scaffoldEverythingDev --> applyEverythingDevOverlay
```

## Data Shapes & Contracts

### `ScaffoldEverythingDevOptions` *(Data Shape)* · [everything-dev.ts:687–690](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L687-L690)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **bosInit** | `BosInitRunner` | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`JsonObject`** | type | map from text to any value | [everything-dev.ts:583](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L583) |

## Behavior

### `buildCounterSpec(projectName)`

*Takes `projectName` (text); returns text.*

Returns ``# Counter service A count that a client moves through the app's typed API. Counts are wh…`.

*Source: [everything-dev.ts:22–71](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L22-L71)*

### `buildCounterContract()`

*Returns text.*

Returns ``${STORY_CITATION} import { oc } from "@orpc/contract"; import { BAD_REQUEST } from "ever…`.

*Source: [everything-dev.ts:73–98](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L73-L98)*

### `buildCounterService()`

*Returns text.*

Returns ``${STORY_CITATION} import type { PGlite } from "@electric-sql/pglite"; import { ORPCError…`.

*Source: [everything-dev.ts:100–168](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L100-L168)*

### `buildCounterLayer()`

*Returns text.*

Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

*Source: [everything-dev.ts:170–195](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L170-L195)*

### `buildApiTest()`

*Returns text.*

Returns ``${STORY_CITATION} import { Effect } from "effect"; import { describe, expect, it } from …`.

*Source: [everything-dev.ts:197–243](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L197-L243)*

### `buildDriver()`

*Returns text.*

Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

*Source: [everything-dev.ts:245–288](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L245-L288)*

### `buildUiCounterRoute()`

*Returns text.*

Returns ``${STORY_CITATION} import { useMutation, useQuery, useQueryClient } from "@tanstack/react…`.

*Source: [everything-dev.ts:290–343](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L290-L343)*

### `buildVibestackDoc(projectName)`

*Takes `projectName` (text); returns text.*

Returns ``# ${projectName}: the vibestack overlay This app's shell (\`bos.app.ts\`, \`api/\`, \`ui…`.

*Source: [everything-dev.ts:345–418](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L345-L418)*

### `overlayFiles(plan)`

The files the overlay adds; a shell that already has one of them is refused rather than overwritten.

*Takes `plan` (`ScaffoldPlan`); returns map from text to text.*

Returns `{ "spec/index.md": `# Counter service A count that a client moves through the app's typed…`.

*Source: [everything-dev.ts:421–462](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L421-L462)*

### `anchorMissing(release, file, anchor)`

*Takes `release` (text), `file` (text), and `anchor` (text); returns `EverythingDevError`.*

Returns `new EverythingDevError( `everything.dev ${release} changed ${file}, so the counter overla…`.

*Source: [everything-dev.ts:464–468](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L464-L468)*

### `atAnchor(source, anchor, edit, fail)`

`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.

*Takes `source` (text), `anchor` (text), `edit` (`{ readonly insert: string } | { readonly replace: string }`), and `fail` (function returning `Error`); returns text.*

Calls `source.indexOf(anchor)`, throws `fail()` if the at is below 0 or `source.indexOf(anchor, at + 1)` is at least 0, sets the end to `at + anchor.length`, and returns insert" in edit ? source.slice(0, end) + edit.insert + source.slice(end) : source.slice(….

*Source: [everything-dev.ts:471–476](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L471-L476)*

### `afterImports(source, line, fail)`

`source` with `line` added after its last top-level import declaration.

*Takes `source` (text), `line` (text), and `fail` (function returning `Error`); returns text.*

- Sets the imports to `[...source.matchAll(/^import\b[^;]*?(?:from\s+)?["'][^"']+["'];[ \t]*$/gms)]`.
- Calls `imports.at(-1)`.
- Throws `fail()` if the last is missing.
- Sets the end to `last.index + last[0].length`.
- Returns ``${source.slice(0, end)}\n${line}${source.slice(end)}``.

*Source: [everything-dev.ts:479–485](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L479-L485)*

### `patchApiContract(source, release?)`

api/src/contract.ts with the counter's routes spread into the app's router. Already patched: unchanged.

*Takes `source` (text) and optional `release` (text); returns text.*

- Returns the source if `source.includes("./counter/contract")`.
- Helper **`fail(anchor)`** — Returns `() => anchorMissing(release, "api/src/contract.ts", anchor)`.
- Calls `atAnchor(source, CONTRACT_ROUTER, { insert: " ...counterContract,\n" }, fail(CONTRACT_R…` (`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.).
- Delegates to `afterImports(routed, 'import { counterContract } from "./counter/contract";', fail("imp…` (`source` with `line` added after its last top-level import declaration.).

*Source: [everything-dev.ts:490–495](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L490-L495)*

### `patchApiIndex(source, release?)`

api/src/index.ts with the counter's secret, layer and handlers. Already patched: unchanged.

*Takes `source` (text) and optional `release` (text); returns text.*

- Returns the source if `source.includes("./counter/service")`.
- Helper **`fail(anchor)`** — Returns `() => anchorMissing(release, "api/src/index.ts", anchor)`.
- Calls `atAnchor(source, INDEX_EFFECT_IMPORT, { replace: 'import { Effect, Layer } from "effect…` (`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.).
- Updates the out to `atAnchor(out, INDEX_SECRETS, { insert: COUNTER_SECRET }, fa…`.
- Updates the out to `atAnchor(out, INDEX_LAYER, { replace: "return Layer.merge(D…`.
- Updates the out to `atAnchor(out, INDEX_ROUTER, { insert: COUNTER_HANDLERS }, f…`.
- Delegates to `atAnchor(out, INDEX_CONTRACT_IMPORT, { insert: 'import { CounterLive } from "./counter/…` (`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.).

*Source: [everything-dev.ts:532–545](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L532-L545)*

### `patchBosApp(source, release?)`

bos.app.ts with the app's own api and ui workspaces mounted. `bos init --overrides ui,api` from everything-dev 2.0.0-rc.48 leaves out their `path` (fixed upstream in everything-dev#1362, not yet released), so bos would load the parent app's published api and ui: `bos types gen` would read the parent's contract, and `bos dev` would serve an api without the counter. Already mounted: unchanged.

*Takes `source` (text) and optional `release` (text); returns text.*

```mermaid
flowchart TD
    s1(["patchBosApp"])
    s2["Set fail(anchor)"]
    s1 --> s2
    s3["source.indexOf(BOS_APP_API)"]
    s2 --> s3
    s4["Set API block"]
    s3 --> s4
    s5["Set out"]
    s4 --> s5
    s6{"!/^ {2}ui:\s*(?:UI\()?\{/m.test(out)?"}
    s5 --> s6
    s7["out.indexOf(BOS_APP_PLUGINS)"]
    s6 -- "Yes" --> s7
    s8(["Return out"])
    s6 --> s8
```

- Helper **`fail(anchor)`** — Returns `() => anchorMissing(release, "bos.app.ts", anchor)`.
- Calls `source.indexOf(BOS_APP_API)`.
- Sets the API block to "" when the API is below 0, otherwise `source.slice(api, source.indexOf("\n },", api))`.
- Sets the out to `/^\s*path:\s*["']api["']/m.test(apiBlock) ? source : atAnchor(source, BOS_APP_API, …`.
- When `!/^ {2}ui:\s*(?:UI\()?\{/m.test(out)`:
  - Calls `out.indexOf(BOS_APP_PLUGINS)`.
  - Throws `fail(BOS_APP_PLUGINS)()` if the at is below 0 or `out.indexOf(BOS_APP_PLUGINS, at + 1)` is at least 0.
  - Splits `out.slice(0, at)` on "\n".
  - Sets the head to `lines.length - 1`.
  - While the head exceeds 0 and `/^ {2}\/\//.test(lines[head - 1] ?? "")`:
    - Updates `head -= 1`.
  - Joins `lines.slice(0, head)` with "\n".
  - Updates the out to ``${before}\n // The app's own UI workspace.\n ui: {\n path:…`.
- Returns the out.

*Source: [everything-dev.ts:556–572](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L556-L572)*

### `patchVitestConfig(source, release?)`

api/vitest.config.ts running vibestack's test/ beside the shell's tests/. Already patched: unchanged.

*Takes `source` (text) and optional `release` (text); returns text.*

Returns the source if `source.includes('"test/**/*.test.ts"')`, then delegates to `atAnchor(source, VITEST_INCLUDE, { replace: 'include: ["tests/**/*.test.ts", "test/**/*…` (`source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.).

*Source: [everything-dev.ts:577–581](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L577-L581)*

### `isObject(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [everything-dev.ts:585](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L585)*

### `readJsonObject(file, rel, release)`

*Takes `file` (text), `rel` (text), and `release` (text); returns `JsonObject`.*

Parses `fs.readFileSync(file, "utf8")` as JSON, throws `EverythingDevError` if the parsed is not an object, and returns the parsed.

*Source: [everything-dev.ts:587–591](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L587-L591)*

### `biomeJson(value)`

JSON as the shell's Biome formats it: two-space indent, an array of plain values on one line when it fits in 100.

*Takes `value`; returns text.*

Delegates to `json(value).replace(/^( *)("[^"]*": )?\[\n((?:\1 {2}(?:"(?:[^"\\]|\\.)*"|-?[\d.eE+-]+|t…`.

*Source: [everything-dev.ts:594–599](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L594-L599)*

### `patchApiTsconfig(config)`

api/tsconfig.json with test/ and gen/ type-checked, and the .ts-suffixed imports vibestack's generated code uses allowed.

*Takes `config` (`JsonObject`); returns `JsonObject`.*

Sets the include to `Array.isArray(config.include) ? config.include.filter((entry): entry is string => t…`, sets the compiler options to the config's compiler options when the config's compiler options is an object, otherwise an empty object, and returns an object containing `compilerOptions` and `allowImportingTsExtensions`.

*Source: [everything-dev.ts:602–610](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L602-L610)*

### `composeRootScripts(template, release?)`

Root scripts that wrap the shell's: `spec gen` before its dev, build and deploy; vibestack's checks beside its own.

*Takes `template` (`Readonly<Record<string, string>>`) and optional `release` (text); returns map from text to text.*

```mermaid
flowchart TD
    s1(["composeRootScripts"])
    s2["Set scripts"]
    s1 --> s2
    s3["For each key in [dev, build, deploy] as const"]
    s2 --> s3
    s4["For each [key, command] in Object.entries(tem…"]
    s3 --> s4
    s5["Set own"]
    s4 --> s5
    s6["Set kept"]
    s5 --> s6
    s7["For each [key, command] in Object.entries(own)"]
    s6 --> s7
    s8(["Return scripts"])
    s7 --> s8
```

- Sets the scripts to `{ ...template }`.
- Walks through each key in `["dev", "build", "deploy"] as const`:
  - Throws `EverythingDevError` if the entry for the key in template is undefined.
- Walks through each entry (`key` and `command`) in `Object.entries(template)`:
  - If `/^(?:dev|dev:.+|build|deploy|start)$/.test(key)` and the command does not start with "spec gen && ", updates `scripts[key] = `spec gen && ${command}``.
- Sets the own to an object containing `check`, `gen`, `accept`, and `new`.
- Sets the kept to `{ typecheck: "typecheck:bos" }`.
- Walks through each entry (`key` and `command`) in `Object.entries(own)`:
  - Sets the previous to the entry for the key in template.
  - If the previous is set and the previous is not the command, updates `scripts[kept[key] ?? `${key}:bos`] = previous`.
  - Updates `scripts[key] = command`.
- Returns the scripts.

*Source: [everything-dev.ts:613–644](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L613-L644)*

### `applyEverythingDevOverlay(shellDir, plan, release)`

Lays the vibestack overlay over the `bos init` shell in `shellDir`.

*Takes `shellDir` (text), `plan` (`ScaffoldPlan`), and `release` (text).*

```mermaid
flowchart TD
    s1(["applyEverythingDevOverlay"])
    s2["overlayFiles(plan)"]
    s1 --> s2
    s3["Finds the matching item in Object.keys(files)…"]
    s2 --> s3
    s4{"the shipped is present?"}
    s3 --> s4
    s5["Fail: EverythingDevError"]
    s4 -- "Yes" --> s5
    s6["Set edit(rel, change)"]
    s4 --> s6
    s7["edit(bos.app.ts, (source) = patchBosApp(sourc…"]
    s6 --> s7
    s8["edit(api/src/contract.ts, (source) = patchApi…"]
    s7 --> s8
    s9["edit(api/src/index.ts, (source) = patchApiInd…"]
    s8 --> s9
    s10["edit(api/vitest.config.ts, (source) = patchVi…"]
    s9 --> s10
    s11["Builds path from shellDir / api/tsconfig.json"]
    s10 --> s11
    s12["Writes file tsconfigPath"]
    s11 --> s12
    s13["Builds path from shellDir / package.json"]
    s12 --> s13
    s14["readJsonObject(manifestPath, package.json, re…"]
    s13 --> s14
    s15["Set scripts"]
    s14 --> s15
    s16["Set dependencies"]
    s15 --> s16
    s17["Writes file manifestPath"]
    s16 --> s17
    s18["For each [rel, content] in Object.entries(fil…"]
    s17 --> s18
    s19["Builds path from shellDir / .nvmrc"]
    s18 --> s19
    s20{"!fs.existsSync(nvmrc)?"}
    s19 --> s20
    s21["Writes file nvmrc"]
    s20 -- "Yes" --> s21
```

- Calls `overlayFiles(plan)` (The files the overlay adds; a shell that already has one of them is refused rather than overwritten.).
- Finds the entry in `Object.keys(files)` where `fs.existsSync(path.join(shellDir, rel))`.
- Throws `EverythingDevError` if the shipped is present.
- Helper **`edit(rel, change)`** — Builds a temporary path alongside the destination, then writes file `file`.
- Calls `edit("bos.app.ts", (source) => patchBosApp(source, release))`.
- Calls `edit("api/src/contract.ts", (source) => patchApiContract(source, release))`.
- Calls `edit("api/src/index.ts", (source) => patchApiIndex(source, release))`.
- Calls `edit("api/vitest.config.ts", (source) => patchVitestConfig(source, release))`.
- Builds a temporary path alongside the destination.
- Writes file `tsconfigPath`.
- Builds a temporary path alongside the destination.
- Calls `readJsonObject(manifestPath, "package.json", release)`.
- Sets the scripts to `isObject(manifest.scripts) ? Object.fromEntries(Object.entries(manifest.scripts).fi…`.
- Sets the dependencies to the manifest's dependencies when the manifest's dependencies is an object, otherwise an empty object.
- Writes file `manifestPath`.
- Walks through each entry (`rel` and `content`) in `Object.entries(files)`:
  - Builds a temporary path alongside the destination.
  - Creates directory `path.dirname(file)`.
  - Writes file `file`.
- Builds a temporary path alongside the destination.
- If `!fs.existsSync(nvmrc)`, writes file `nvmrc`.

*Source: [everything-dev.ts:647–685](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L647-L685)*

### `scaffoldEverythingDev(plan, options?)`

Scaffolds plan.targetDir (empty) from `bos init` plus the vibestack overlay. Both happen in a staging directory, and the result is copied into the target only once both succeeded: a failure leaves the target as it was.

*Takes `plan` (`ScaffoldPlan`) and optional `options` (`ScaffoldEverythingDevOptions`).*

```mermaid
flowchart TD
    s1(["scaffoldEverythingDev"])
    s2["Set nothingWritten(error)"]
    s1 --> s2
    s3["stageEverythingDevShell(plan.projectName, opt…"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["Guaranteed cleanup block"]
    s4 --> s5
```

- Helper **`nothingWritten(error)`** — Throws `EverythingDevError` if `error instanceof EverythingDevError`, then throws `error`.
- Awaits `stageEverythingDevShell(plan.projectName, options.bosInit ?? runBosInit).catch(nothingW…`.
- Tries the following:
  - Calls `applyEverythingDevOverlay(staged.dir, plan, staged.release)` (Lays the vibestack overlay over the `bos init` shell in `shellDir`.).
  If `error (error)` occurs:
    - Calls `staged.dispose()`.
    - Calls `nothingWritten(error)`.
- Runs with guaranteed cleanup:
  - Calls `fs.cpSync(staged.dir, plan.targetDir, { recursive: true })`.
  Always afterwards: calls `staged.dispose()`.

*Source: [everything-dev.ts:696–713](../../../../../packages/create-vibestack/src/skeletons/everything-dev.ts#L696-L713)*
