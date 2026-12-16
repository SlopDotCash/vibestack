# Module Specification: `everything-dev.ts`

- **Source:** `packages/create-vibestack/src/skeletons/everything-dev.ts` (TypeScript, rev `cfc378367a69`)
- **Coverage:** 38 explained · 0 partial · 0 opaque (38 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `JsonObject` | Record<string, unknown> | `everything-dev.ts:L583` |
| export interface | `ScaffoldEverythingDevOptions` | readonly `bosInit?: BosInitRunner` | `everything-dev.ts:L687-L690` |

## Behaviors

### `buildCounterSpec` (function)

- **Inputs:** `projectName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# Counter service A count that a client moves through the app's typed API. Counts are wh…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L22-L71`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:22-71` (offsets `1024..2460`, hash `b8b08a22b2d8`)

</details>

### `buildCounterContract` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import { oc } from "@orpc/contract"; import { BAD_REQUEST } from "ever…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L73-L98`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:73-98` (offsets `2462..3245`, hash `1990def1f47f`)

</details>

### `buildCounterService` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import type { PGlite } from "@electric-sql/pglite"; import { ORPCError…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L100-L168`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:100-168` (offsets `3247..5736`, hash `232ef232f796`)

</details>

### `buildCounterLayer` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L170-L195`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:170-195` (offsets `5738..6660`, hash `4d68277db667`)

</details>

### `buildApiTest` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import { Effect } from "effect"; import { describe, expect, it } from …`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L197-L243`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:197-243` (offsets `6662..8383`, hash `7dea130d596b`)

</details>

### `buildDriver` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import { PGlite } from "@electric-sql/pglite"; import { Effect, Layer …`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L245-L288`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:245-288` (offsets `8385..10100`, hash `f47f312cc2a2`)

</details>

### `buildUiCounterRoute` (function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${STORY_CITATION} import { useMutation, useQuery, useQueryClient } from "@tanstack/react…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L290-L343`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:290-343` (offsets `10102..11876`, hash `4305c61a829a`)

</details>

### `buildVibestackDoc` (function)

- **Inputs:** `projectName: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``# ${projectName}: the vibestack overlay This app's shell (\`bos.app.ts\`, \`api/\`, \`ui…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L345-L418`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:345-418` (offsets `11878..15701`, hash `07e465ae900d`)

</details>

### `overlayFiles` (function)

- **Author intent (jsdoc):** The files the overlay adds; a shell that already has one of them is refused rather than overwritten.
- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `{ "spec/index.md": `# Counter service A count that a client moves through the app's typed…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L421-L462`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:421-462` (offsets `15811..17380`, hash `e87cc5d25d75`)

</details>

### `anchorMissing` (function)

- **Inputs:** `release: string`, `file: string`, `anchor: string`
- **Contract (declared/inferred):** Returns `EverythingDevError`

**Execution sequence:**
1. Returns `new EverythingDevError( `everything.dev ${release} changed ${file}, so the counter overla…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L464-L468`, status: explained)</summary>

- Raw return type: `EverythingDevError`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:464-468` (offsets `17382..17718`, hash `7bac6e9cc8af`)

</details>

### `atAnchor` (function)

- **Author intent (jsdoc):** `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.
- **Inputs:** `source: string`, `anchor: string`, `edit: { readonly insert: string } | { readonly replac…`, `fail: () => Error`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `at`: Calls `source.indexOf(anchor)`.
2. **If** `at < 0 || source.indexOf(anchor, at + 1) >= 0`:
   1. **Throws** `fail()`.
3. Sets `end` to `at + anchor.length`.
4. Returns `"insert" in edit ? source.slice(0, end) + edit.insert + source.slice(end) : source.slice(…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L471-L476`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:471-476` (offsets `17829..18254`, hash `653c1dcb8086`)

</details>

### `afterImports` (function)

- **Author intent (jsdoc):** `source` with `line` added after its last top-level import declaration.
- **Inputs:** `source: string`, `line: string`, `fail: () => Error`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `imports` to `[...source.matchAll(/^import\b[^;]*?(?:from\s+)?["'][^"']+["'];[ \t]*$/gms)]`.
2. Stores as `last`: Calls `imports.at(-1)`.
3. **If** `last === undefined`:
   1. **Throws** `fail()`.
4. Sets `end` to `last.index + last[0].length`.
5. Returns ``${source.slice(0, end)}\n${line}${source.slice(end)}``.

<details>
<summary>Details & Provenance (`everything-dev.ts:L479-L485`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:479-485` (offsets `18335..18692`, hash `74f2bcb51534`)

</details>

### `patchApiContract` (exported function)

- **Author intent (jsdoc):** api/src/contract.ts with the counter's routes spread into the app's router. Already patched: unchanged.
- **Inputs:** `source: string`, `release: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `source.includes("./counter/contract")`:
   1. Returns `source`.
2. Sets `fail` to `(anchor: string) => () => anchorMissing(release, "api/src/contract.ts", anchor)`.
3. Stores as `routed`: Calls `atAnchor(source, CONTRACT_ROUTER, { insert: " ...counterContract,\n" }, fail(CONTRACT_R…`. *(callee intent: `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.)*
4. Returns result of: Calls `afterImports(routed, 'import { counterContract } from "./counter/contract";', fail("imp…`. *(callee intent: `source` with `line` added after its last top-level import declaration.)*

<details>
<summary>Details & Provenance (`everything-dev.ts:L490-L495`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:490-495` (offsets `18871..19328`, hash `3eaeb8e7c59b`)

</details>

### `patchApiIndex` (exported function)

- **Author intent (jsdoc):** api/src/index.ts with the counter's secret, layer and handlers. Already patched: unchanged.
- **Inputs:** `source: string`, `release: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `source.includes("./counter/service")`:
   1. Returns `source`.
2. Sets `fail` to `(anchor: string) => () => anchorMissing(release, "api/src/index.ts", anchor)`.
3. Stores as `out`: Calls `atAnchor(source, INDEX_EFFECT_IMPORT, { replace: 'import { Effect, Layer } from "effect…`. *(callee intent: `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.)*
4. Mutates state: out = atAnchor(out, INDEX_SECRETS, { insert: COUNTER_SECRET }, fa….
5. Mutates state: out = atAnchor(out, INDEX_LAYER, { replace: "return Layer.merge(D….
6. Mutates state: out = atAnchor(out, INDEX_ROUTER, { insert: COUNTER_HANDLERS }, f….
7. Returns result of: Calls `atAnchor(out, INDEX_CONTRACT_IMPORT, { insert: 'import { CounterLive } from "./counter/…`. *(callee intent: `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.)*

<details>
<summary>Details & Provenance (`everything-dev.ts:L532-L545`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:532-545` (offsets `20619..21608`, hash `a56655b91daf`)

</details>

### `patchBosApp` (exported function)

- **Author intent (jsdoc):** bos.app.ts with the app's own api and ui workspaces mounted. `bos init --overrides ui,api` from everything-dev 2.0.0-rc.48 leaves out their `path` (fixed upstream in everything-dev#1362, not yet released), so bos would load the parent app's published api and ui: `bos types gen` would read the parent's contract, and `bos dev` would serve an api without the counter. Already mounted: unchanged.
- **Inputs:** `source: string`, `release: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `fail` to `(anchor: string) => () => anchorMissing(release, "bos.app.ts", anchor)`.
2. Stores as `api`: Calls `source.indexOf(BOS_APP_API)`.
3. Sets `apiBlock` to `api < 0 ? "" : source.slice(api, source.indexOf("\n },", api))`.
4. Sets `out` to `/^\s*path:\s*["']api["']/m.test(apiBlock) ? source : atAnchor(source, BOS_APP_API, …`.
5. **If** `!/^ {2}ui:\s*(?:UI\()?\{/m.test(out)`:
   1. Stores as `at`: Calls `out.indexOf(BOS_APP_PLUGINS)`.
   2. **If** `at < 0 || out.indexOf(BOS_APP_PLUGINS, at + 1) >= 0`:
      1. **Throws** `fail(BOS_APP_PLUGINS)()`.
   3. Stores as `lines`: Calls `out.slice(0, at).split("\n")`.
   4. Sets `head` to `lines.length - 1`.
   5. **Loops (while)** over `head > 0 && /^ {2}\/\//.test(lines[head - 1] ?? "")`:
      1. Mutates state: head -= 1.
   6. Stores as `before`: Calls `lines.slice(0, head).join("\n")`.
   7. Mutates state: out = `${before}\n // The app's own UI workspace.\n ui: {\n path:….
6. Returns `out`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L556-L572`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:556-572` (offsets `22100..23126`, hash `9a8b7c96f7f5`)

</details>

### `patchVitestConfig` (exported function)

- **Author intent (jsdoc):** api/vitest.config.ts running vibestack's test/ beside the shell's tests/. Already patched: unchanged.
- **Inputs:** `source: string`, `release: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `source.includes('"test/**/*.test.ts"')`:
   1. Returns `source`.
2. Returns result of: Calls `atAnchor(source, VITEST_INCLUDE, { replace: 'include: ["tests/**/*.test.ts", "test/**/*…`. *(callee intent: `source` with `insert` put right after the one occurrence of `anchor`, or `replace` put in its place.)*

<details>
<summary>Details & Provenance (`everything-dev.ts:L577-L581`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:577-581` (offsets `23297..23629`, hash `f123e8ebeedc`)

</details>

### `isObject` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L585`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:585-585` (offsets `23675..23802`, hash `1dccb1d05175`)

</details>

### `readJsonObject` (function)

- **Inputs:** `file: string`, `rel: string`, `release: string`
- **Contract (declared/inferred):** Returns `JsonObject`

**Execution sequence:**
1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(file, "utf8"))`.
2. **If** `!isObject(parsed)`:
   1. **Throws** `new EverythingDevError(`everything.dev ${release} wrote a ${rel} that is not a …`.
3. Returns `parsed`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L587-L591`, status: explained)</summary>

- Raw return type: `JsonObject`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:587-591` (offsets `23804..24099`, hash `f0e94ab684d7`)

</details>

### `biomeJson` (exported function)

- **Author intent (jsdoc):** JSON as the shell's Biome formats it: two-space indent, an array of plain values on one line when it fits in 100.
- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `json(value).replace(/^( *)("[^"]*": )?\[\n((?:\1 {2}(?:"(?:[^"\\]|\\.)*"|-?[\d.eE+-]+|t…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L594-L599`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:594-599` (offsets `24222..24610`, hash `6bcc63308821`)

</details>

### `patchApiTsconfig` (exported function)

- **Author intent (jsdoc):** api/tsconfig.json with test/ and gen/ type-checked, and the .ts-suffixed imports vibestack's generated code uses allowed.
- **Inputs:** `config: JsonObject`
- **Contract (declared/inferred):** Returns `JsonObject`

**Execution sequence:**
1. Sets `include` to `Array.isArray(config.include) ? config.include.filter((entry): entry is string => t…`.
2. Sets `compilerOptions` to `isObject(config.compilerOptions) ? config.compilerOptions : {}`.
3. Returns `{ ...config, compilerOptions: { ...compilerOptions, allowImportingTsExtensions: true }, i…`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L602-L610`, status: explained)</summary>

- Raw return type: `JsonObject`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:602-610` (offsets `24741..25208`, hash `b2530955dfe0`)

</details>

### `composeRootScripts` (exported function)

- **Author intent (jsdoc):** Root scripts that wrap the shell's: `spec gen` before its dev, build and deploy; vibestack's checks beside its own.
- **Inputs:** `template: Readonly<Record<string, string>>`, `release: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Sets `scripts` to `{ ...template }`.
2. **Loops (for-of)** over `const key of ["dev", "build", "deploy"] as const`:
   1. **If** `template[key] === undefined`:
      1. **Throws** `new EverythingDevError(`everything.dev ${release} has no root "${key}" script, …`.
3. **Loops (for-of)** over `const [key, command] of Object.entries(template)`:
   1. **If** `/^(?:dev|dev:.+|build|deploy|start)$/.test(key) && !command.startsWith("spec ge…`:
      1. Mutates state: scripts[key] = `spec gen && ${command}`.
4. Sets `own` to `{ check: "spec check", gen: "spec gen", accept: "spec accept", new: "spec new", stu…`.
5. Sets `kept` to `{ typecheck: "typecheck:bos" }`.
6. **Loops (for-of)** over `const [key, command] of Object.entries(own)`:
   1. Sets `previous` to `template[key]`.
   2. **If** `previous !== undefined && previous !== command`:
      1. Mutates state: scripts[kept[key] ?? `${key}:bos`] = previous.
   3. Mutates state: scripts[key] = command.
7. Returns `scripts`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L613-L644`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:613-644` (offsets `25333..27091`, hash `950cc301d164`)

</details>

### `applyEverythingDevOverlay` (exported function)

- **Author intent (jsdoc):** Lays the vibestack overlay over the `bos init` shell in `shellDir`.
- **Inputs:** `shellDir: string`, `plan: ScaffoldPlan`, `release: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `files`: Calls `overlayFiles(plan)`. *(callee intent: The files the overlay adds; a shell that already has one of them is refused rather than overwritten.)*
2. Stores as `shipped`: Calls `Object.keys(files).find((rel) => fs.existsSync(path.join(shellDir, rel)))`.
3. **If** `shipped !== undefined`:
   1. **Throws** `new EverythingDevError(`everything.dev ${release} now ships ${shipped}, which t…`.
4. Sets `edit` to `(rel: string, change: (source: string) => string) => { const file = path.join(shell…`.
5. Calls `edit("bos.app.ts", (source) => patchBosApp(source, release))`.
6. Calls `edit("api/src/contract.ts", (source) => patchApiContract(source, release))`.
7. Calls `edit("api/src/index.ts", (source) => patchApiIndex(source, release))`.
8. Calls `edit("api/vitest.config.ts", (source) => patchVitestConfig(source, release))`.
9. Stores as `tsconfigPath`: Calls `path.join(shellDir, "api/tsconfig.json")`.
10. Calls `fs.writeFileSync(tsconfigPath, biomeJson(patchApiTsconfig(readJsonObject(tsconfigPath, …`.
11. Stores as `manifestPath`: Calls `path.join(shellDir, "package.json")`.
12. Stores as `manifest`: Calls `readJsonObject(manifestPath, "package.json", release)`.
13. Sets `scripts` to `isObject(manifest.scripts) ? Object.fromEntries(Object.entries(manifest.scripts).fi…`.
14. Sets `dependencies` to `isObject(manifest.dependencies) ? manifest.dependencies : {}`.
15. Calls `fs.writeFileSync(manifestPath, json({ ...manifest, scripts: composeRootScripts(scripts,…`.
16. **Loops (for-of)** over `const [rel, content] of Object.entries(files)`:
   1. Stores as `file`: Calls `path.join(shellDir, rel)`.
   2. Calls `fs.mkdirSync(path.dirname(file), { recursive: true })`.
   3. Calls `fs.writeFileSync(file, content)`.
17. Stores as `nvmrc`: Calls `path.join(shellDir, ".nvmrc")`.
18. **If** `!fs.existsSync(nvmrc)`:
   1. Calls `fs.writeFileSync(nvmrc, "26.13.0\n")`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L647-L685`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:647-685` (offsets `27168..29227`, hash `dec2858a22ce`)

</details>

### `scaffoldEverythingDev` (exported function)

- **Author intent (jsdoc):** Scaffolds plan.targetDir (empty) from `bos init` plus the vibestack overlay. Both happen in a staging directory, and the result is copied into the target only once both succeeded: a failure leaves the target as it was.
- **Inputs:** `plan: ScaffoldPlan`, `options: ScaffoldEverythingDevOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `nothingWritten` to `(error: unknown): never => { if (error instanceof EverythingDevError) throw new Eve…`.
2. Stores as `staged`: Awaits `stageEverythingDevShell(plan.projectName, options.bosInit ?? runBosInit).catch(nothingW…`.
3. **Runs protected scope** with failure handling:
   1. Calls `applyEverythingDevOverlay(staged.dir, plan, staged.release)`. *(callee intent: Lays the vibestack overlay over the `bos init` shell in `shellDir`.)*
   **On failure** (`error (error)`):
      1. Calls `staged.dispose()`.
      2. Calls `nothingWritten(error)`.
4. **Ensures cleanup afterwards** around:
   1. Calls `fs.cpSync(staged.dir, plan.targetDir, { recursive: true })`.
   **Always afterwards (finally):**
      1. Calls `staged.dispose()`.

<details>
<summary>Details & Provenance (`everything-dev.ts:L696-L713`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/create-vibestack/src/skeletons/everything-dev.ts:696-713` (offsets `29620..30337`, hash `da61172eaf5d`)

</details>
