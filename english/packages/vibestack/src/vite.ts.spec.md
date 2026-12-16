# Module Specification: `vite.ts`

- **Source:** `packages/vibestack/src/vite.ts` (TypeScript, rev `3db876d60b1b`)
- **Coverage:** 74 explained · 0 partial · 0 opaque (74 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `VibelangHmrGuardOptions` | `enabled?: boolean` | `vite.ts:L40-L43` |
| export interface | `DesignTokensOptions` | `tokens?: string` | `vite.ts:L45-L48` |
| export interface | `MobileHmrOptions` | `safeAreaOverlay?: boolean`, `wakeReconnect?: boolean`, `allowedHosts?: string[]`, `warmup?: string[] \| false`, `optimizeDeps?: string[] \| false` | `vite.ts:L50-L61` |
| export interface | `VibestackViteOptions` | `vibelangHmr?: VibelangHmrGuardOptions \| false`, `tokens?: DesignTokensOptions \| false`, `mobile?: MobileHmrOptions \| false` | `vite.ts:L63-L70` |
| type | `AnyModuleNode` | ModuleNode \| EnvironmentModuleNode | `vite.ts:L208` |
| interface | `CachedDep` | readonly `file: string`, readonly `paths: readonly string[]` | `vite.ts:L210-L213` |
| interface | `DepCacheEntry` | readonly `stamp: string`, readonly `deps: readonly CachedDep[]` | `vite.ts:L215-L218` |
| type | `VibeLoadResult` | { code?: string; map?: unknown } \| string \| null \| undefined | `vite.ts:L328` |
| type | `ChannelListener` | (payload: unknown) => void | `vite.ts:L329` |
| interface | `EnvVibeState` | `compileRev: number`, `lastVibeFailed: boolean`, `compiledCode: Map<string, string>`, `prefetchedLoad: Map<string, { rev: number; result: VibeLoadResult; watchFiles: string[]…` | `vite.ts:L402-L407` |

## Behaviors

### `slash` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `filePath.replaceAll("\\", "/")`.

<details>
<summary>Details & Provenance (`vite.ts:L123-L125`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:123-125` (offsets `4653..4738`, hash `ebdf44fa7fb5`)

</details>

### `cleanId` (function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `idx`: Calls `id.indexOf("?")`.
2. Returns `idx < 0 ? id : id.slice(0, idx)`.

<details>
<summary>Details & Provenance (`vite.ts:L127-L130`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:127-130` (offsets `4740..4853`, hash `b911423d95d7`)

</details>

### `canonicalPaths` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `resolved`: Calls `slash(path.resolve(filePath))`.
2. **Runs protected scope** with failure handling:
   1. Stores as `real`: Calls `slash(fs.realpathSync(filePath))`.
   2. Returns `real === resolved ? [resolved] : [resolved, real]`.
   **On failure** (`any exception`):
      1. Returns `[resolved]`.

<details>
<summary>Details & Provenance (`vite.ts:L132-L140`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/vite.ts:132-140` (offsets `4855..5120`, hash `013f2c0408ed`)

</details>

### `isVibeFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `slash(filePath)`.
2. Returns `VIBE_EXT.test(normalized) || VIBE_MODULE_OUTPUT.test(normalized)`.

<details>
<summary>Details & Provenance (`vite.ts:L142-L145`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:142-145` (offsets `5122..5285`, hash `d66559a71d02`)

</details>

### `vibeCacheKey` (function)

- **Inputs:** `idOrFile: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cleaned`: Calls `cleanId(idOrFile)`.
2. Sets `source` to `cleaned.endsWith(".vibex.jsx") && !fs.existsSync(cleaned) && fs.existsSync(cleaned.…`.
3. Returns result of: Calls `slash(path.resolve(source))`.

<details>
<summary>Details & Provenance (`vite.ts:L147-L153`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:147-153` (offsets `5287..5569`, hash `71e1269d73fc`)

</details>

### `isNativeVibeDecl` (function)

- **Inputs:** `filePath: string`, `specifier: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `text` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: text = fs.readFileSync(filePath, "utf8").
   **On failure** (`any exception`):
      1. Returns `false`.
3. Sets `quoted` to ``"${specifier}"``.
4. Returns `text === `export * from ${quoted};\n` || text === `export * from ${quoted};\nexport { def…`.

<details>
<summary>Details & Provenance (`vite.ts:L155-L166`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:155-166` (offsets `5571..5988`, hash `61d78be07039`)

</details>

### `isGeneratedVibeDecl` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `slash(filePath)`.
2. **If** `VIBE_DECL_DIR.test(normalized) || VIBE_SIDECAR_TMP.test(normalized)`:
   1. Returns `true`.
3. **If** `normalized.endsWith(".d.vibe.ts") || normalized.endsWith(".d.vibex.ts")`:
   1. Returns `true`.
4. **If** `normalized.endsWith(".d.ts") && !/\.d\.[^./\\]+\.ts$/.test(normalized)`:
   1. Stores as `stem`: Calls `filePath.slice(0, -".d.ts".length)`.
   2. **Loops (for-of)** over `const ext of [".vibe", ".vibex"]`:
      1. **If** `fs.existsSync(stem + ext) && isNativeVibeDecl(filePath, `./${path.basename(stem…`:
         1. Returns `true`.
5. Returns `false`.

<details>
<summary>Details & Provenance (`vite.ts:L168-L181`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:168-181` (offsets `5990..6603`, hash `1182ac533143`)

</details>

### `isCompilerCacheFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `dir` to `process.env.VIBELANG_CACHE_DIR`.
2. Returns `Boolean(dir) && path.dirname(path.resolve(filePath)) === path.resolve(dir!) && /^[A-Za-z0…`.

<details>
<summary>Details & Provenance (`vite.ts:L183-L186`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:183-186` (offsets `6605..6857`, hash `693dd1e880aa`)

</details>

### `resolveRelativeImport` (function)

- **Inputs:** `fromFile: string`, `specifier: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!specifier.startsWith(".")`:
   1. Returns `undefined`.
2. Stores as `base`: Calls `path.resolve(path.dirname(fromFile), specifier)`.
3. Sets `candidates` to `[]`.
4. **If** `/\.[cm]?jsx?$/.test(base)`:
   1. Stores as `stem`: Calls `base.replace(/\.[cm]?jsx?$/, "")`.
   2. **Loops (for-of)** over `const ext of [".ts", ".tsx", ".vibe", ".vibex", ".mts", ".cts"]`:
      1. Calls `candidates.push(stem + ext)`.
5. **Loops (for-of)** over `const ext of RESOLVE_EXTS`:
   1. Calls `candidates.push(base + ext)`.
6. **Loops (for-of)** over `const index of INDEX_FILES`:
   1. Calls `candidates.push(path.join(base, index))`.
7. **Loops (for-of)** over `const candidate of candidates`:
   1. **Runs protected scope** with failure handling:
      1. **If** `fs.statSync(candidate).isFile()`:
         1. Returns `candidate`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`vite.ts:L202`).
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`vite.ts:L188-L206`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/vite.ts:188-206` (offsets `6859..7604`, hash `4a030640be65`)

</details>

### `extractRelativeSpecifiers` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `specs` to `new Set<string>()`.
2. **Loops (for-of)** over `const re of [SIDE_EFFECT_IMPORT, FROM_IMPORT, DYNAMIC_IMPORT]`:
   1. Mutates state: re.lastIndex = 0.
   2. Sets `match` to `undefined`.
   3. **Loops (while)** over `(match = re.exec(text)) !== null`:
      1. Sets `spec` to `match[1]`.
      2. **If** `spec && spec.startsWith(".")`:
         1. Calls `specs.add(spec)`.
3. Returns `[...specs]`.

<details>
<summary>Details & Provenance (`vite.ts:L220-L231`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/vite.ts:220-231` (offsets `7845..8239`, hash `dbc19ede2c47`)

</details>

### `createVibeDepTracker` (function)

- **Contract (declared/inferred):** Returns `{ isTransitiveDep: (vibeFiles: Iterable<string>, targetPaths: ReadonlySet<string>) => boolean; }`

**Execution sequence:**
1. Sets `cache` to `new Map<string, DepCacheEntry>()`.
2. **Defines helper** `directDeps(filePath)`:
   1. Sets `stamp` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(filePath)`.
      2. Mutates state: stamp = `${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}`.
      **On failure** (`any exception`):
         1. Mutates state: Removes `filePath` from `cache`.
         2. Returns `[]`.
   3. Stores as `hit`: Calls `cache.get(filePath)`.
   4. **If** `hit && hit.stamp === stamp`:
      1. Returns `hit.deps`.
   5. Sets `text` to `undefined`.
   6. **Runs protected scope** with failure handling:
      1. Mutates state: text = fs.readFileSync(filePath, "utf8").
      **On failure** (`any exception`):
         1. Returns `[]`.
   7. Sets `deps` to `[]`.
   8. **Loops (for-of)** over `const spec of extractRelativeSpecifiers(text)`:
      1. Stores as `resolved`: Calls `resolveRelativeImport(filePath, spec)`.
      2. **If** `resolved`:
         1. Calls `deps.push({ file: resolved, paths: canonicalPaths(resolved) })`.
   9. **If** `cache.size >= DEP_CACHE_LIMIT`:
      1. Calls `cache.clear()`.
   10. Mutates state: Stores `filePath` → `{ stamp, deps }` in `cache`.
   11. Returns `deps`.
3. **Defines helper** `isTransitiveDep(vibeFiles, targetPaths)`:
   1. Sets `visited` to `new Set<string>()`.
   2. Sets `queue` to `[]`.
   3. **Loops (for-of)** over `const file of vibeFiles`:
      1. Calls `queue.push(file)`.
   4. **Loops (while)** over `queue.length > 0`:
      1. Stores as `current`: Calls `queue.pop()`.
      2. **Loops (for-of)** over `const dep of directDeps(current)`:
         1. **Loops (for-of)** over `const p of dep.paths`:
            1. **If** `targetPaths.has(p)`:
               1. Returns `true`.
         2. Sets `key` to `dep.paths[0]`.
         3. **If** `!visited.has(key)`:
            1. Calls `visited.add(key)`.
            2. Calls `queue.push(dep.file)`.
   5. Returns `false`.
4. Returns `{ isTransitiveDep }`.

<details>
<summary>Details & Provenance (`vite.ts:L233-L284`, status: explained)</summary>

- Raw return type: `{ isTransitiveDep: (vibeFiles: Iterable<string>, targetPaths: ReadonlySet<string>) => boolean; }`
- Source span: `packages/vibestack/src/vite.ts:233-284` (offsets `8241..9801`, hash `e7639417a192`)

</details>

### `hasVibeImporter` (function)

- **Inputs:** `modules: readonly AnyModuleNode[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `visited` to `new Set<AnyModuleNode>()`.
2. Sets `stack` to `[...modules]`.
3. **Loops (while)** over `stack.length > 0`:
   1. Stores as `mod`: Calls `stack.pop()`.
   2. **If** `visited.has(mod)`:
      1. **[Opaque expression]** `continue;` (`vite.ts:L291`).
   3. Calls `visited.add(mod)`.
   4. **Loops (for-of)** over `const importer of mod.importers`:
      1. **If** `importer.file && isVibeFile(importer.file)`:
         1. Returns `true`.
      2. Calls `stack.push(importer)`.
4. Returns `false`.

<details>
<summary>Details & Provenance (`vite.ts:L286-L299`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:286-299` (offsets `9803..10248`, hash `9ab5f8e6795d`)

</details>

### `loadedVibeFiles` (function)

- **Inputs:** `graph: { idToModuleMap: Map<string, AnyModuleNode> } |…`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. **If** `!graph`:
   1. Returns `[]`.
2. Sets `files` to `new Set<string>()`.
3. **Loops (for-of)** over `const mod of graph.idToModuleMap.values()`:
   1. **If** `mod.file && isVibeFile(mod.file)`:
      1. Calls `files.add(mod.file)`.
4. Returns `[...files]`.

<details>
<summary>Details & Provenance (`vite.ts:L301-L308`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/vite.ts:301-308` (offsets `10250..10554`, hash `7399a8fa79f2`)

</details>

### `extractHook` (function)

- **Inputs:** `hook: Fn | { handler: Fn } | undefined`
- **Contract (declared/inferred):** Returns `Fn | undefined`

**Execution sequence:**
1. **If** `!hook`:
   1. Returns `undefined`.
2. Returns `typeof hook === "function" ? hook : hook.handler`.

<details>
<summary>Details & Provenance (`vite.ts:L310-L313`, status: explained)</summary>

- Raw return type: `Fn | undefined`
- Source span: `packages/vibestack/src/vite.ts:310-313` (offsets `10556..10768`, hash `7a34f8891925`)

</details>

### `replaceHook` (function)

- **Inputs:** `target: Record<string, unknown>`, `key: string`, `wrapped: Fn`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `existing` to `target[key]`.
2. **If** `typeof existing === "object" && existing !== null && "handler" in existing`:
   1. Mutates state: (existing as { handler: Fn }).handler = wrapped.
   **Otherwise:**
      1. Mutates state: target[key] = wrapped.

<details>
<summary>Details & Provenance (`vite.ts:L315-L326`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/vite.ts:315-326` (offsets `10770..11121`, hash `dd023498ddd9`)

</details>

### `runWithVibeErrorSpy` (function)

- **Inputs:** `channel: { send?: (payload: unknown) => void } | undefin…`, `work: () => Promise<T>`, `onError: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ result: T; sentVibeError: boolean; }>`

**Execution sequence:**
1. Sets `sentVibeError` to `false`.
2. Sets `listeners` to `undefined`.
3. Sets `onSend` to `undefined`.
4. **If** `channel && typeof channel.send === "function"`:
   1. Mutates state: listeners = channelListeners.get(channel).
   2. **If** `!listeners`:
      1. Mutates state: listeners = new Set().
      2. Mutates state: Stores `channel` → `listeners` in `channelListeners`.
      3. Sets `rawSend` to `channel.send`.
      4. Sets `active` to `listeners`.
      5. Mutates state: channel.send = function spiedSend(this: unknown, payload: unknown) { for (….
   3. Mutates state: onSend = (payload: unknown) => { if ( typeof payload === "object" &&….
   4. Calls `listeners.add(onSend)`.
5. **Runs protected scope** with failure handling:
   1. Stores as `result`: Awaits `work()`.
   2. Returns `{ result, sentVibeError }`.
   **On failure** (`error (error)`):
      1. Calls `onError()`.
      2. **Throws** `error`.
   **Always afterwards (finally):**
      1. **If** `listeners && onSend`:
         1. Mutates state: Removes `onSend` from `listeners`.

<details>
<summary>Details & Provenance (`vite.ts:L332-L373`, status: explained)</summary>

- Raw return type: `Promise<{ result: T; sentVibeError: boolean; }>`
- Source span: `packages/vibestack/src/vite.ts:332-373` (offsets `11329..12731`, hash `ca22ce0235bf`)

</details>

### `hasCustomVibeQuery` (function)

- **Inputs:** `id: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `queryIndex`: Calls `id.indexOf("?")`.
2. **If** `queryIndex < 0`:
   1. Returns `false`.
3. Stores as `rawQuery`: Calls `id.slice(queryIndex + 1)`.
4. **If** `!rawQuery`:
   1. Returns `false`.
5. **Loops (for-of)** over `const part of rawQuery.split("&")`:
   1. **If** `!part`:
      1. **[Opaque expression]** `continue;` (`vite.ts:L388`).
   2. Stores as `eq`: Calls `part.indexOf("=")`.
   3. Sets `key` to `eq >= 0 ? part.slice(0, eq) : part`.
   4. **If** `!ALLOWED_VIBE_QUERY_PARAMS.has(key)`:
      1. Returns `true`.
6. Returns `false`.

<details>
<summary>Details & Provenance (`vite.ts:L382-L394`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/vite.ts:382-394` (offsets `13114..13549`, hash `b5e7dd574a98`)

</details>

### `cloneVibeLoadResult` (function)

- **Inputs:** `result: VibeLoadResult`
- **Contract (declared/inferred):** Returns `VibeLoadResult`

**Execution sequence:**
1. **If** `typeof result === "string" || !result`:
   1. Returns `result`.
2. Sets `map` to `result.map && typeof result.map === "object" ? { ...result.map } : result.map`.
3. Returns `{ ...result, ...(map !== undefined ? { map } : {}) }`.

<details>
<summary>Details & Provenance (`vite.ts:L396-L400`, status: explained)</summary>

- Raw return type: `VibeLoadResult`
- Source span: `packages/vibestack/src/vite.ts:396-400` (offsets `13551..13839`, hash `773bbe045974`)

</details>

### `vibelangHmrGuard` (exported function)

- **Author intent (jsdoc):** Guards `vibelang-vite` during `vite` dev so edits to unrelated `.tsx`/`.ts` files (or to `.ts` files whose `.vibe` dependents compile to identical JavaScript) do not trigger redundant VibeLang project compiles or unnecessary full reloads; unchanged `.vibe` outputs fall through to React Fast Refresh.
- **Inputs:** `options: VibelangHmrGuardOptions`
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Sets `enabled` to `options.enabled ?? true`.
2. Stores as `depTracker`: Calls `createVibeDepTracker()`.
3. Sets `envStates` to `new Map<string, EnvVibeState>()`.
4. Sets `getEnvState` to `(name?: string): EnvVibeState => { const key = name ?? "client"; let state = envSta…`.
5. Sets `anyEnvFailed` to `() => { for (const state of envStates.values()) if (state.lastVibeFailed) return tr…`.
6. Sets `bumpAllEnvs` to `() => { for (const state of envStates.values()) { state.compileRev++; state.prefetc…`.
7. Sets `lastGraph` to `undefined`.
8. **Defines helper** `isRelevantToVibe(file, modules, graph, failed)`:
   1. Stores as `normalized`: Calls `slash(file)`.
   2. **If** `NON_VIBE_FILE.test(normalized) || IGNORED_JSON.test(normalized)`:
      1. Returns `false`.
   3. **If** `failed`:
      1. Returns `true`.
   4. **If** `isVibeFile(normalized) || CONFIG_JSON.test(normalized)`:
      1. Returns `true`.
   5. **If** `!WATCHED_SCRIPT.test(normalized) && !normalized.endsWith(".json")`:
      1. Returns `false`.
   6. **If** `modules.length > 0 && hasVibeImporter(modules)`:
      1. Returns `true`.
   7. Stores as `vibes`: Calls `loadedVibeFiles(graph)`.
   8. **If** `vibes.length === 0`:
      1. Returns `false`.
   9. Sets `targetPaths` to `new Set(canonicalPaths(file))`.
   10. Returns result of: Calls `depTracker.isTransitiveDep(vibes, targetPaths)`.
9. **Implements service methods:**
   **Method** `configureServer(server)`:
      1. Mutates state: lastGraph = server.environments?.client?.moduleGraph ?? server.moduleGr….
   **Method** `configResolved(config)`:
      1. **If** `!enabled`:
         1. Returns `void`.
      2. Stores as `vibePlugin`: Calls `config.plugins.find((plugin) => plugin.name === "vibelang")`.
      3. **If** `!vibePlugin || wrappedVibelangPlugins.has(vibePlugin)`:
         1. Returns `void`.
      4. Calls `wrappedVibelangPlugins.add(vibePlugin)`.
      5. Sets `mutable` to `vibePlugin`.
      6. Stores as `origLoad`: Calls `extractHook<(this: unknown, id: string) => Promise<VibeLoadResult>>(vibePlugin.load as …`.
      7. Stores as `origHotUpdate`: Calls `extractHook< (this: { environment?: { moduleGraph: { idToModuleMap: Map<string, AnyModu…`.
      8. Stores as `origHandleHotUpdate`: Calls `extractHook< (this: unknown, ctx: HmrContext) => Promise<ModuleNode[] | void> >(vibePlu…`.
      9. Stores as `origWatchChange`: Calls `extractHook<(this: unknown, id: string, change: { event: string }) => void>( vibePlugin…`.
      10. **If** `origLoad`:
         1. Calls `replaceHook(mutable, "load", async function wrappedLoad( this: { addWatchFile?: (file: …`.
      11. **If** `origWatchChange`:
         1. Calls `replaceHook(mutable, "watchChange", function wrappedWatchChange(this: unknown, id: stri…`.
      12. **Defines helper** `probeVibeLoad(env, modId, modKey, rev, pluginCtx)`:
         1. Stores as `customQuery`: Calls `hasCustomVibeQuery(modId)`.
         2. **If** `!customQuery`:
            1. Stores as `existing`: Calls `env.prefetchedLoad.get(modKey)`.
            2. **If** `existing && existing.rev === rev`:
               1. Returns `typeof existing.result === "string" ? existing.result : existing.result?.code`.
         3. Sets `watchFiles` to `[]`.
         4. Sets `baseCtx` to `pluginCtx && typeof pluginCtx === "object" ? pluginCtx : Object.prototype`.
         5. Stores as `probeCtx`: Calls `Object.assign(Object.create(baseCtx), { addWatchFile(file: string) { watchFiles.push(fi…`.
         6. Stores as `next`: Awaits `origLoad!.call(probeCtx, modId)`.
         7. Sets `nextCode` to `typeof next === "string" ? next : next?.code`.
         8. **If** `!customQuery && typeof nextCode === "string" && rev === env.compileRev`:
            1. Mutates state: Stores `modKey` → `{ rev, result: next, watchFiles }` in `env.prefetchedLoad`.
         9. Returns `nextCode`.
      13. **Defines helper** `filterUnchangedVibeOutputs(env, file, contextModules, returned, sentVibeError, rev, pluginCtx)`:
         1. **If** `returned === undefined`:
            1. Returns `undefined`.
         2. **If** `returned.length === 0`:
            1. **If** `sentVibeError && rev === env.compileRev`:
               1. Mutates state: env.lastVibeFailed = true.
            2. Returns `returned`.
         3. **If** `rev === env.compileRev`:
            1. Mutates state: env.lastVibeFailed = false.
         4. **If** `!origLoad`:
            1. Returns `returned`.
         5. Sets `editedCanonical` to `new Set(canonicalPaths(file))`.
         6. Stores as `editedIsVibe`: Calls `isVibeFile(file)`.
         7. Sets `kept` to `[]`.
         8. Sets `changedVibeCount` to `0`.
         9. **Loops (for-of)** over `const mod of returned`:
            1. **If** `!mod.file || !isVibeFile(mod.file)`:
               1. Calls `kept.push(mod)`.
               2. **[Opaque expression]** `continue;` (`vite.ts:L584`).
            2. Sets `modId` to `mod.id ?? mod.file`.
            3. Stores as `modKey`: Calls `vibeCacheKey(modId)`.
            4. Sets `isEdited` to `editedIsVibe && (editedCanonical.has(modKey) || editedCanonical.has(slash(path.reso…`.
            5. Sets `previous` to `isEdited ? undefined : env.compiledCode.get(modKey)`.
            6. **If** `!isEdited && previous === undefined`:
               1. Calls `kept.push(mod)`.
               2. Mutates state: Increments `changedVibeCount`.
               3. **[Opaque expression]** `continue;` (`vite.ts:L593`).
            7. **Runs protected scope** with failure handling:
               1. Stores as `nextCode`: Awaits `probeVibeLoad(env, modId, modKey, rev, pluginCtx)`.
               2. **If** `!isEdited && typeof nextCode === "string" && nextCode === previous`:
                  1. **If** `rev === env.compileRev`:
                     1. Mutates state: Removes `modKey` from `env.prefetchedLoad`.
                  2. **[Opaque expression]** `continue;` (`vite.ts:L599`).
               3. **If** `typeof nextCode === "string" && rev === env.compileRev`:
                  1. Mutates state: Stores `modKey` → `nextCode` in `env.compiledCode`.
               **On failure** (`any exception`):
                  1. **If** `rev === env.compileRev`:
                     1. Mutates state: env.lastVibeFailed = true.
            8. Calls `kept.push(mod)`.
            9. Mutates state: Increments `changedVibeCount`.
         10. **If** `!editedIsVibe && changedVibeCount === 0`:
            1. Returns `contextModules.length > 0 ? undefined : kept`.
         11. Returns `kept`.
      14. **Defines helper** `runGuardedHotUpdate(envName, file, contextModules, graph, channel, pluginCtx, invokeOrig)`:
         1. **If** `isCompilerCacheFile(file) || isGeneratedVibeDecl(file)`:
            1. Returns `[]`.
         2. **If** `envName !== "client" && contextModules.length === 0`:
            1. Returns `[]`.
         3. **If** `graph`:
            1. Mutates state: lastGraph = graph.
         4. Stores as `env`: Calls `getEnvState(envName)`.
         5. **If** `!isRelevantToVibe(file, contextModules, graph ?? lastGraph, env.lastVibeFailed)`:
            1. Returns `undefined`.
         6. Sets `rev` to `++env.compileRev`.
         7. Calls `env.prefetchedLoad.clear()`.
         8. Stores as `{ result, sentVibeError }`: Awaits `runWithVibeErrorSpy(channel, invokeOrig, () => { if (rev === env.compileRev) env.lastVi…`.
         9. Returns result of: Calls `filterUnchangedVibeOutputs(env, file, contextModules, result, sentVibeError, rev, plugi…`.
      15. **If** `origHotUpdate`:
         1. Calls `replaceHook(mutable, "hotUpdate", async function wrappedHotUpdate( this: { environment?…`.
      16. **If** `origHandleHotUpdate`:
         1. Calls `replaceHook(mutable, "handleHotUpdate", async function wrappedHandleHotUpdate(this: unk…`.

<details>
<summary>Details & Provenance (`vite.ts:L414-L656`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/vibestack/src/vite.ts:414-656` (offsets `14367..24767`, hash `a6e93757d7c4`)

</details>

### `discoverTokensFile` (function)

- **Inputs:** `root: string`, `configured?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `configured`:
   1. Stores as `resolved`: Calls `path.resolve(root, configured)`.
   2. **If** `fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()`:
      1. Stores as `nested`: Calls `path.join(resolved, "tokens.json")`.
      2. Returns `fs.existsSync(nested) ? nested : undefined`.
   3. Returns `fs.existsSync(resolved) ? resolved : undefined`.
2. Stores as `dir`: Calls `path.resolve(root)`.
3. **Loops (for)** over `let depth = 0; depth < 4; depth++`:
   1. **Loops (for-of)** over `const candidate of [ path.join(dir, "tokens.json"), path.join(dir, "…`:
      1. **If** `fs.existsSync(candidate)`:
         1. Returns `candidate`.
   2. Stores as `parent`: Calls `path.dirname(dir)`.
   3. **If** `parent === dir`:
      1. **[Opaque expression]** `break;` (`vite.ts:L676`).
   4. Mutates state: dir = parent.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`vite.ts:L658-L680`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/vite.ts:658-680` (offsets `24769..25574`, hash `33bb9c967ce0`)

</details>

### `readTextOrUndefined` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(file, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`vite.ts:L682-L688`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/vite.ts:682-688` (offsets `25576..25730`, hash `ef2bcd4b411c`)

</details>

### `writeFileAtomicIfChanged` (function)

- **Inputs:** `file: string`, `text: string`, `shouldCommit: () => boolean`, `beforeRename?: () => void`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!shouldCommit()`:
   1. Returns `void`.
2. Stores as `existing`: Awaits `fsp.readFile(file, "utf8").catch(() => undefined)`.
3. **If** `existing === text`:
   1. Returns `void`.
4. Awaits `fsp.mkdir(path.dirname(file), { recursive: true })`.
5. Sets `tmp` to ``${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp``.
6. **Runs protected scope** with failure handling:
   1. Writes `tmp` (text) to `fsp`.
   2. **If** `!shouldCommit()`:
      1. Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
      2. Returns `void`.
   3. Calls `beforeRename?.()`.
   4. Awaits `fsp.rename(tmp, file)`.
   **On failure** (`error (error)`):
      1. Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
      2. **Throws** `error`.

<details>
<summary>Details & Provenance (`vite.ts:L690-L708`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/vite.ts:690-708` (offsets `25732..26482`, hash `92001f85d7d5`)

</details>

### `designTokensClientSource` (function)

- **Inputs:** `initialCss: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ `const INITIAL_TOKENS_CSS = ${JSON.stringify(initialCss)};`, `let pendingObserver = n…`.

<details>
<summary>Details & Provenance (`vite.ts:L710-L756`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:710-756` (offsets `26484..28528`, hash `c2189302a7f7`)

</details>

### `invalidateGeneratedCss` (function)

- **Inputs:** `server: ViteDevServer`, `targetFiles: ReadonlySet<string>`, `broadcast: boolean`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `graph` to `server.environments?.client?.moduleGraph ?? server.moduleGraph`.
2. Stores as `now`: Calls `Date.now()`.
3. Sets `toUpdate` to `new Set<AnyModuleNode>()`.
4. Sets `visitCssImporters` to `(mod: AnyModuleNode) => { if (toUpdate.has(mod)) return; toUpdate.add(mod); for (co…`.
5. **Loops (for-of)** over `const target of targetFiles`:
   1. Stores as `mods`: Calls `graph.getModulesByFile(target)`.
   2. **If** `!mods`:
      1. **[Opaque expression]** `continue;` (`vite.ts:L771`).
   3. **Loops (for-of)** over `const mod of mods`:
      1. Calls `visitCssImporters(mod)`.
6. **If** `toUpdate.size === 0`:
   1. **Loops (for-of)** over `const mod of graph.idToModuleMap.values()`:
      1. **If** `mod.file && /\.css$/i.test(mod.file) && !slash(mod.file).includes("/node_module…`:
         1. Calls `visitCssImporters(mod)`.
7. **Loops (for-of)** over `const mod of toUpdate`:
   1. **If** `server.environments?.client?.moduleGraph`:
      1. Calls `server.environments.client.moduleGraph.invalidateModule(mod as EnvironmentModuleNode, u…`.
      **Otherwise:**
         1. Calls `server.moduleGraph.invalidateModule(mod as ModuleNode, undefined, now, true)`.
8. **If** `!broadcast`:
   1. Returns `void`.
9. Stores as `updates`: Calls `[...toUpdate] .filter((mod) => { if (!mod.url || !/\.css(?:\?|$)/i.test(mod.url) || mod…`.
10. **If** `updates.length > 0`:
   1. Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
   2. Calls `channel.send({ type: "update", updates })`.

<details>
<summary>Details & Provenance (`vite.ts:L758-L807`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/vite.ts:758-807` (offsets `28530..30414`, hash `03a17b4a066d`)

</details>

### `watchTokensPath` (function)

- **Inputs:** `file: string`, `onTrigger: () => void`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(file)`.
2. Stores as `baseName`: Calls `path.basename(file)`.
3. Sets `dirWatcher` to `undefined`.
4. Sets `fileWatcher` to `undefined`.
5. Sets `retryTimer` to `undefined`.
6. Sets `closed` to `false`.
7. Sets `scheduleReattach` to `(attempt = 0) => { if (closed || attempt > 4) return; if (retryTimer) clearTimeout(…`.
8. Sets `attachFile` to `(attempt = 0) => { if (closed) return; fileWatcher?.close(); fileWatcher = undefine…`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: dirWatcher = fs.watch(dir, { persistent: false }, (_eventType, filename)….
   2. Calls `dirWatcher.on("error", () => { dirWatcher?.close(); dirWatcher = undefined; })`.
   **On failure** (`any exception`):
      1. Mutates state: dirWatcher = undefined.
10. Calls `attachFile(0)`.
11. Mutates state: closed = true.
12. **If** `retryTimer`:
   1. Calls `clearTimeout(retryTimer)`.
   2. Mutates state: retryTimer = undefined.
13. Closes `dirWatcher`.
14. Mutates state: dirWatcher = undefined.
15. Closes `fileWatcher`.
16. Mutates state: fileWatcher = undefined.

<details>
<summary>Details & Provenance (`vite.ts:L809-L880`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/vibestack/src/vite.ts:809-880` (offsets `30416..32319`, hash `3e5fe7cbdf32`)

</details>

### `designTokens` (exported function)

- **Author intent (jsdoc):** Watches `tokens.json` during `vite` dev and regenerates `generated/{tokens,theme}.css` via two-tier HMR: value-only edits swap `<style data-vibestack-tokens>` in milliseconds without rebuilding Tailwind, while structural edits trigger a targeted `js-update`/`css-update`.
- **Inputs:** `options: DesignTokensOptions`
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Stores as `root`: Calls `process.cwd()`.
2. Sets `base` to `""`.
3. Sets `tokensFile` to `undefined`.
4. Sets `tokensDir` to `undefined`.
5. Sets `generatedTokensFile` to `undefined`.
6. Sets `generatedThemeFile` to `undefined`.
7. Sets `tokensCanonical` to `new Set<string>()`.
8. Sets `generatedTokensCanonical` to `new Set<string>()`.
9. Sets `generatedThemeCanonical` to `new Set<string>()`.
10. Sets `generatedCssCanonical` to `new Set<string>()`.
11. Sets `errorShown` to `false`.
12. Sets `lastErrorStamp` to `undefined`.
13. Sets `lastBuiltContent` to `undefined`.
14. Sets `lastBuiltStamp` to `undefined`.
15. Sets `lastThemeCss` to `undefined`.
16. Sets `lastTokensCss` to `undefined`.
17. Sets `fastPathCss` to `""`.
18. Sets `generatedWrites` to `new Map<string, string>()`.
19. Sets `persistGen` to `0`.
20. Stores as `persistQueue`: Calls `Promise.resolve()`.
21. Sets `enoentRetry` to `undefined`.
22. Sets `detachWatcher` to `undefined`.
23. **Defines helper** `resolveTokens(baseRoot)`:
   1. Mutates state: root = baseRoot.
   2. Calls `generatedWrites.clear()`.
   3. Mutates state: tokensFile = discoverTokensFile(root, options.tokens).
   4. **If** `!tokensFile`:
      1. Mutates state: tokensDir = undefined.
      2. Mutates state: generatedTokensFile = undefined.
      3. Mutates state: generatedThemeFile = undefined.
      4. Mutates state: tokensCanonical = new Set().
      5. Mutates state: generatedTokensCanonical = new Set().
      6. Mutates state: generatedThemeCanonical = new Set().
      7. Mutates state: generatedCssCanonical = new Set().
      8. Returns `void`.
   5. Mutates state: tokensDir = path.dirname(tokensFile).
   6. Stores as `generatedDir`: Calls `path.join(tokensDir, "generated")`.
   7. Mutates state: generatedTokensFile = path.join(generatedDir, "tokens.css").
   8. Mutates state: generatedThemeFile = path.join(generatedDir, "theme.css").
   9. Mutates state: tokensCanonical = new Set(canonicalPaths(tokensFile)).
   10. Mutates state: generatedTokensCanonical = new Set(canonicalPaths(generatedTokensFile)).
   11. Mutates state: generatedThemeCanonical = new Set(canonicalPaths(generatedThemeFile)).
   12. Mutates state: generatedCssCanonical = new Set([...generatedTokensCanonical, ...generatedThemeCano….
   13. **If** `lastThemeCss === undefined`:
      1. Mutates state: lastThemeCss = readTextOrUndefined(generatedThemeFile).
   14. **If** `lastTokensCss === undefined`:
      1. Mutates state: lastTokensCss = readTextOrUndefined(generatedTokensFile).
24. **Defines helper** `invalidateVirtualTokensModule(server)`:
   1. Sets `envGraph` to `server.environments?.client?.moduleGraph`.
   2. **If** `envGraph`:
      1. Stores as `mod`: Calls `envGraph.getModuleById(RESOLVED_TOKENS_HMR)`.
      2. **If** `mod`:
         1. Calls `envGraph.invalidateModule(mod, undefined, Date.now(), true)`.
      3. Returns `void`.
   3. Stores as `mod`: Calls `server.moduleGraph.getModuleById(RESOLVED_TOKENS_HMR)`.
   4. **If** `mod`:
      1. Calls `server.moduleGraph.invalidateModule(mod, undefined, Date.now(), true)`.
25. **Defines helper** `persistFastPath(server, dir, tokensCssText, tokens, gen)`:
   1. Stores as `tokensOut`: Calls `path.join(dir, "generated", "tokens.css")`.
   2. Stores as `designFile`: Calls `path.join(dir, "design.md")`.
   3. Sets `stillCurrent` to `() => gen === persistGen`.
   4. Mutates state: persistQueue = persistQueue.then(async () => { if (!stillCurrent()) return….
26. **Defines helper** `rebuildTokens(server, allowTransientRetry)`:
   1. **If** `!tokensFile || !tokensDir`:
      1. Returns `false`.
   2. Sets `currentStamp` to `undefined`.
   3. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(tokensFile)`.
      2. Sets `stamp` to ``${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
      3. Mutates state: currentStamp = stamp.
      4. **If** `stamp === lastBuiltStamp`:
         1. Returns `false`.
      5. Stores as `text`: Calls `fs.readFileSync(tokensFile, "utf8")`.
      6. Mutates state: lastBuiltStamp = stamp.
      7. **If** `text === lastBuiltContent && !errorShown`:
         1. Returns `false`.
      8. Stores as `tokens`: Calls `parseTokens(JSON.parse(text))`.
      9. Stores as `nextTokensCss`: Calls `tokensCss(tokens)`.
      10. Stores as `nextThemeCss`: Calls `themeCss(tokens)`.
      11. Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
      12. Sets `gen` to `++persistGen`.
      13. Mutates state: lastErrorStamp = undefined.
      14. **If** `!errorShown && lastThemeCss !== undefined && nextThemeCss === lastThemeCss`:
         1. Mutates state: lastBuiltContent = text.
         2. **If** `nextTokensCss !== lastTokensCss`:
            1. Mutates state: lastTokensCss = nextTokensCss.
            2. Mutates state: fastPathCss = nextTokensCss.
            3. Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: nextTokensCss } …`.
            4. Calls `invalidateVirtualTokensModule(server)`.
         3. Calls `persistFastPath(server, tokensDir, nextTokensCss, tokens, gen)`.
         4. Returns `true`.
      15. Mutates state: errorShown = false.
      16. Mutates state: fastPathCss = "".
      17. Stores as `written`: Calls `buildTokenProject(tokensDir, tokens)`.
      18. **If** `generatedTokensFile && written.includes(generatedTokensFile)`:
         1. Mutates state: Stores `generatedTokensFile` → `nextTokensCss` in `generatedWrites`.
      19. **If** `generatedThemeFile && written.includes(generatedThemeFile)`:
         1. Mutates state: Stores `generatedThemeFile` → `nextThemeCss` in `generatedWrites`.
      20. Mutates state: lastBuiltContent = text.
      21. Mutates state: lastThemeCss = nextThemeCss.
      22. Mutates state: lastTokensCss = nextTokensCss.
      23. Calls `invalidateVirtualTokensModule(server)`.
      24. Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: "" } })`.
      25. Calls `invalidateGeneratedCss(server, generatedCssCanonical)`.
      26. Returns `true`.
      **On failure** (`error (error)`):
         1. Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`.
         2. **If** `code === "ENOENT" && allowTransientRetry`:
            1. **If** `enoentRetry`:
               1. Calls `clearTimeout(enoentRetry)`.
            2. Mutates state: enoentRetry = setTimeout(() => { enoentRetry = undefined; if (tokensFile ….
            3. Calls `enoentRetry.unref?.()`.
            4. Returns `false`.
         3. Mutates state: errorShown = true.
         4. Mutates state: lastBuiltContent = undefined.
         5. Mutates state: lastBuiltStamp = undefined.
         6. **If** `currentStamp !== undefined && currentStamp === lastErrorStamp`:
            1. Returns `false`.
         7. Mutates state: lastErrorStamp = currentStamp.
         8. Sets `message` to `error instanceof Error ? error.message : String(error)`.
         9. Calls `server.config.logger.error(`[vibestack:design-tokens] ${message}`)`.
         10. Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
         11. Calls `channel.send({ type: "error", err: { message: `Design tokens error: ${message}`, stack:…`.
         12. Returns `false`.
27. **Implements service methods:**
   **Method** `configResolved(config)`:
      1. Mutates state: base = normalizeBasePrefix(config.base || "/").
      2. Calls `resolveTokens(config.root)`.
   **Method** `configureServer(server)`:
      1. Calls `detachWatcher?.()`.
      2. Mutates state: detachWatcher = undefined.
      3. Calls `resolveTokens(server.config.root)`.
      4. **If** `!tokensFile`:
         1. Returns `void`.
      5. Calls `server.watcher.add(tokensFile)`.
      6. Sets `onChange` to `(file: string) => { if (canonicalPaths(file).some((p) => tokensCanonical.has(p))) r…`.
      7. Calls `server.watcher.on("change", onChange)`.
      8. Calls `server.watcher.on("add", onChange)`.
      9. Stores as `stopDirect`: Calls `watchTokensPath(tokensFile, () => rebuildTokens(server))`.
      10. Mutates state: detachWatcher = () => { if (enoentRetry) { clearTimeout(enoentRetry); enoen….
      11. Calls `server.httpServer?.once("close", () => { detachWatcher?.(); detachWatcher = undefined; …`.
   **Method** `closeWatcher()`:
      1. Calls `detachWatcher?.()`.
      2. Mutates state: detachWatcher = undefined.
   **Method** `resolveId(id)`:
      1. **If** `tokensFile && (id === VIRTUAL_TOKENS_HMR || id === `${base}${VIRTUAL_TOKENS_HMR…`:
         1. Returns `RESOLVED_TOKENS_HMR`.
      2. Returns `undefined`.
   **Method** `load(id)`:
      1. **If** `id !== RESOLVED_TOKENS_HMR`:
         1. Returns `undefined`.
      2. Returns result of: Calls `designTokensClientSource(fastPathCss)`.
   **Method** `transformIndexHtml()`:
      1. **If** `!tokensFile`:
         1. Returns `undefined`.
      2. Returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_TOKENS_HMR}` }, inject…`.
   **Method** `hotUpdate(context)`:
      1. **If** `!tokensFile`:
         1. Returns `undefined`.
      2. Stores as `paths`: Calls `canonicalPaths(context.file)`.
      3. **If** `paths.some((p) => tokensCanonical.has(p))`:
         1. **If** `this?.environment && this.environment.name !== "client"`:
            1. Returns `undefined`.
         2. Calls `rebuildTokens(context.server)`.
         3. Returns `context.modules.length === 0 ? [] : undefined`.
      4. Sets `file` to `paths.some((p) => generatedTokensCanonical.has(p)) ? generatedTokensFile : paths.so…`.
      5. **If** `!file`:
         1. Returns `undefined`.
      6. Stores as `expected`: Calls `generatedWrites.get(file)`.
      7. **If** `expected === undefined`:
         1. Returns `undefined`.
      8. **If** `readTextOrUndefined(file) === expected`:
         1. Returns `[]`.
      9. Mutates state: Removes `file` from `generatedWrites`.
      10. Returns `undefined`.

<details>
<summary>Details & Provenance (`vite.ts:L887-L1124`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/vibestack/src/vite.ts:887-1124` (offsets `32610..42283`, hash `f07feec9656a`)

</details>

### `normalizeBasePrefix` (function)

- **Inputs:** `rawBase: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!rawBase || rawBase === "/" || rawBase.startsWith(".")`:
   1. Returns `""`.
2. Returns result of: Calls `rawBase.replace(/\/$/, "")`.

<details>
<summary>Details & Provenance (`vite.ts:L1126-L1129`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:1126-1129` (offsets `42285..42452`, hash `dc4039fa7f02`)

</details>

### `mobileHmrClientSource` (function)

- **Inputs:** `epoch: string`, `safeAreaOverlay: boolean`, `wakeReconnect: boolean`, `basePrefix: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `epochUrl` to ``${basePrefix}${HMR_EPOCH_PATH}``.
2. Sets `lines` to `[]`.
3. **If** `safeAreaOverlay`:
   1. Calls `lines.push( `const OVERLAY_CSS = \`.backdrop { padding: max(env(safe-area-inset-top, 0p…`.
4. **If** `wakeReconnect`:
   1. Calls `lines.push( `const INITIAL_EPOCH = ${JSON.stringify(epoch)};`, `const EPOCH_URL = ${JSO…`.
5. **If** `safeAreaOverlay || wakeReconnect`:
   1. Calls `lines.push( `if (import.meta.hot) {`, ` import.meta.hot.dispose(() => {`, ...(safeAreaO…`.
6. Returns ``${lines.join("\n")}\n``.

<details>
<summary>Details & Provenance (`vite.ts:L1131-L1248`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:1131-1248` (offsets `42454..48209`, hash `1ec1d06db6f7`)

</details>

### `packageNameOf` (function)

- **Inputs:** `spec: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `parts`: Calls `spec.split("/")`.
2. Returns `spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]`.

<details>
<summary>Details & Provenance (`vite.ts:L1252-L1255`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/vite.ts:1252-1255` (offsets `48300..48453`, hash `29e5e7a72673`)

</details>

### `readDeclaredDeps` (function)

- **Inputs:** `pkgJsonPath: string`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"))`.
   2. Returns `{ ...raw.dependencies, ...raw.devDependencies }`.
   **On failure** (`any exception`):
      1. Returns `{}`.

<details>
<summary>Details & Provenance (`vite.ts:L1257-L1267`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/vibestack/src/vite.ts:1257-1267` (offsets `48455..48798`, hash `da90105e374b`)

</details>

### `findWorkspacePackageJson` (function)

- **Inputs:** `root: string`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `dir`: Calls `path.resolve(root)`.
2. **Loops (for)** over `; ; `:
   1. Stores as `candidate`: Calls `path.join(dir, "node_modules", ...name.split("/"), "package.json")`.
   2. **If** `fs.existsSync(candidate)`:
      1. **Runs protected scope** with failure handling:
         1. Returns result of: Calls `fs.realpathSync(candidate)`.
         **On failure** (`any exception`):
            1. Returns `candidate`.
   3. Stores as `parent`: Calls `path.dirname(dir)`.
   4. **If** `parent === dir`:
      1. Returns `undefined`.
   5. Mutates state: dir = parent.

<details>
<summary>Details & Provenance (`vite.ts:L1269-L1284`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/vite.ts:1269-1284` (offsets `48800..49269`, hash `3dd1e14aa218`)

</details>

### `resolvableDeps` (function)

- **Inputs:** `root: string`, `candidates: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `pkgJsonPath`: Calls `path.join(root, "package.json")`.
2. Stores as `req`: Calls `createRequire(pkgJsonPath)`.
3. Stores as `declared`: Calls `readDeclaredDeps(pkgJsonPath)`.
4. Sets `hasPkgJson` to `Object.keys(declared).length > 0`.
5. Sets `workspaceReqs` to `[]`.
6. **Loops (for-of)** over `const [name, version] of Object.entries(declared)`:
   1. **If** `typeof version !== "string" || !version.startsWith("workspace:")`:
      1. **[Opaque expression]** `continue;` (`vite.ts:L1293`).
   2. Stores as `wsPkgPath`: Calls `findWorkspacePackageJson(root, name)`.
   3. **If** `!wsPkgPath`:
      1. **[Opaque expression]** `continue;` (`vite.ts:L1295`).
   4. Calls `workspaceReqs.push({ name, req: createRequire(wsPkgPath), deps: readDeclaredDeps(wsPkgP…`.
7. Sets `found` to `[]`.
8. **Loops (for-of)** over `const dep of candidates`:
   1. Stores as `pkgName`: Calls `packageNameOf(dep)`.
   2. **If** `!hasPkgJson || pkgName in declared`:
      1. **Runs protected scope** with failure handling:
         1. Calls `req.resolve(dep)`.
         2. Calls `found.push(dep)`.
         3. **[Opaque expression]** `continue;` (`vite.ts:L1305`).
         **On failure** (`any exception`): handles via `undefined`.
   3. **If** `UI_NESTED_DEPS.has(pkgName)`:
      1. **Loops (for-of)** over `const ws of workspaceReqs`:
         1. **If** `!(pkgName in ws.deps)`:
            1. **[Opaque expression]** `continue;` (`vite.ts:L1312`).
         2. **Runs protected scope** with failure handling:
            1. Calls `ws.req.resolve(dep)`.
            2. Calls `found.push(`${ws.name} > ${dep}`)`.
            3. **[Opaque expression]** `break;` (`vite.ts:L1316`).
            **On failure** (`any exception`):
               1. **[Opaque expression]** `continue;` (`vite.ts:L1318`).
9. Returns `found`.

<details>
<summary>Details & Provenance (`vite.ts:L1286-L1324`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/vite.ts:1286-1324` (offsets `49271..50626`, hash `7a671de45fca`)

</details>

### `existingWarmupFiles` (function)

- **Inputs:** `root: string`, `candidates: readonly string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `candidates.filter((rel) => fs.existsSync(path.resolve(root, rel)))`.

<details>
<summary>Details & Provenance (`vite.ts:L1326-L1328`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/vite.ts:1326-1328` (offsets `50628..50792`, hash `10e78c131ad5`)

</details>

### `mobileHmr` (exported function)

- **Author intent (jsdoc):** Adds mobile WebView and attached-device HMR resilience: - Merges `.local` into `server.allowedHosts` and local/LAN/Capacitor origins into `server.cors` - Patches `<vite-error-overlay>` Shadow DOM styles with safe-area insets - Serves `/@vibestack-hmr-epoch` and checks liveness on phone wake/online without spurious reloads - Pre-includes resolvable core deps in `optimizeDeps.include` and configures `server.warmup`
- **Inputs:** `options: MobileHmrOptions`
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Sets `safeAreaOverlay` to `options.safeAreaOverlay ?? true`.
2. Sets `wakeReconnect` to `options.wakeReconnect ?? true`.
3. Sets `extraHosts` to `options.allowedHosts ?? [".local"]`.
4. Stores as `epoch`: Calls `crypto.randomUUID()`.
5. Sets `base` to `""`.
6. **Implements service methods:**
   **Method** `config(userConfig)`:
      1. Stores as `root`: Calls `path.resolve(userConfig.root ?? process.cwd())`.
      2. Sets `out` to `{}`.
      3. Sets `server` to `{}`.
      4. **If** `userConfig.server?.allowedHosts !== true`:
         1. Sets `existing` to `Array.isArray(userConfig.server?.allowedHosts) ? userConfig.server.allowedHosts : []`.
         2. Stores as `missing`: Calls `extraHosts.filter((host) => !existing.includes(host))`.
         3. **If** `missing.length > 0`:
            1. Mutates state: server.allowedHosts = missing.
      5. **If** `userConfig.server?.cors === undefined`:
         1. Mutates state: server.cors = { origin: [LOCAL_AND_LAN_ORIGIN, CAPACITOR_ORIGIN] }.
      6. **If** `options.warmup !== false`:
         1. Sets `warmupCandidates` to `options.warmup ?? existingWarmupFiles(root, DEFAULT_WARMUP_FILES)`.
         2. Sets `existingWarmup` to `userConfig.server?.warmup?.clientFiles ?? []`.
         3. Stores as `missingWarmup`: Calls `warmupCandidates.filter((file) => !existingWarmup.includes(file))`.
         4. **If** `missingWarmup.length > 0`:
            1. Mutates state: server.warmup = { clientFiles: missingWarmup }.
      7. **If** `Object.keys(server).length > 0`:
         1. Mutates state: out.server = server.
      8. **If** `options.optimizeDeps !== false`:
         1. Sets `depCandidates` to `options.optimizeDeps ?? resolvableDeps(root, CORE_OPTIMIZE_DEPS)`.
         2. Sets `existingInclude` to `userConfig.optimizeDeps?.include ?? []`.
         3. Stores as `missingInclude`: Calls `depCandidates.filter((dep) => !existingInclude.includes(dep))`.
         4. **If** `missingInclude.length > 0`:
            1. Mutates state: out.optimizeDeps = { include: missingInclude }.
      9. Returns `out`.
   **Method** `configResolved(config)`:
      1. Mutates state: base = normalizeBasePrefix(config.base || "/").
   **Method** `configureServer(server)`:
      1. **If** `!wakeReconnect`:
         1. Returns `void`.
      2. Sets `endpoint` to ``${base}${HMR_EPOCH_PATH}``.
      3. Calls `server.middlewares.use((req, res, next) => { const reqPath = (req.url ?? "/").split("?"…`.
   **Method** `resolveId(id)`:
      1. **If** `id === VIRTUAL_MOBILE_HMR || id === `${base}${VIRTUAL_MOBILE_HMR}``:
         1. Returns `RESOLVED_MOBILE_HMR`.
      2. Returns `undefined`.
   **Method** `load(id)`:
      1. **If** `id !== RESOLVED_MOBILE_HMR`:
         1. Returns `undefined`.
      2. Returns result of: Calls `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, base)`.
   **Method** `transformIndexHtml()`:
      1. **If** `!safeAreaOverlay && !wakeReconnect`:
         1. Returns `undefined`.
      2. Returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_MOBILE_HMR}` }, inject…`.

<details>
<summary>Details & Provenance (`vite.ts:L1337-L1416`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/vibestack/src/vite.ts:1337-1416` (offsets `51234..54449`, hash `2fdc2251b1ba`)

</details>

### `previewBuild` (function)

- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Sets `root` to `undefined`.
2. Sets `inputs` to `undefined`.
3. **Implements service methods:**
   **Method** `configResolved(config)`:
      1. **If** `config.mode === "production" && config.build.write && !config.build.ssr && !con…`:
         1. Mutates state: root = config.root.
   **Method** `buildStart()`:
      1. **If** `!root`:
         1. Returns `void`.
      2. **Runs protected scope** with failure handling:
         1. Mutates state: inputs = (await import("./explore.ts")).pageInputs(root).
         **On failure** (`any exception`):
            1. Mutates state: inputs = undefined.
   **Method** `writeBundle(_, bundle)`:
      1. **If** `!root || !inputs || !Object.hasOwn(bundle, "index.html")`:
         1. Returns `void`.
      2. **Runs protected scope** with failure handling:
         1. Calls `(await import("./explore.ts")).recordPreviewBuild(root, inputs)`.
         **On failure** (`any exception`):
            1. Mutates state: inputs = undefined.

<details>
<summary>Details & Provenance (`vite.ts:L1418-L1439`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/vibestack/src/vite.ts:1418-1439` (offsets `54451..55300`, hash `3cdf98b63903`)

</details>

### `vibestackVite` (exported function)

- **Author intent (jsdoc):** Composable Vibestack Vite dev preset combining `vibelangHmrGuard`, `designTokens`, and `mobileHmr`, with `answerAppDir` so Studio and `pnpm cli device` find the server.
- **Inputs:** `options: VibestackViteOptions`
- **Contract (declared/inferred):** Returns `Plugin[]`

**Execution sequence:**
1. Sets `plugins` to `[answerAppDir(), previewBuild()]`.
2. **If** `options.vibelangHmr !== false`:
   1. Calls `plugins.push(vibelangHmrGuard(options.vibelangHmr))`.
3. **If** `options.tokens !== false`:
   1. Calls `plugins.push(designTokens(options.tokens))`.
4. **If** `options.mobile !== false`:
   1. Calls `plugins.push(mobileHmr(options.mobile))`.
5. Returns `plugins`.

<details>
<summary>Details & Provenance (`vite.ts:L1445-L1451`, status: explained)</summary>

- Raw return type: `Plugin[]`
- Source span: `packages/vibestack/src/vite.ts:1445-1451` (offsets `55485..55883`, hash `62a1297e14cd`)

</details>
