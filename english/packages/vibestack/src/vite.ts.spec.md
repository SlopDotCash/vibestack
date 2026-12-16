# vite.ts

*Source: [packages/vibestack/src/vite.ts](../../../../packages/vibestack/src/vite.ts) · TypeScript · rev `3db876d60b1b`*

## Types & Contracts

- **`VibelangHmrGuardOptions`** *(interface)* — `enabled?: boolean` · [vite.ts:40–43](../../../../packages/vibestack/src/vite.ts#L40-L43)
- **`DesignTokensOptions`** *(interface)* — `tokens?: string` · [vite.ts:45–48](../../../../packages/vibestack/src/vite.ts#L45-L48)
- **`MobileHmrOptions`** *(interface)* — `safeAreaOverlay?: boolean`, `wakeReconnect?: boolean`, `allowedHosts?: string[]`, `warmup?: string[] | false`, `optimizeDeps?: string[] | false` · [vite.ts:50–61](../../../../packages/vibestack/src/vite.ts#L50-L61)
- **`VibestackViteOptions`** *(interface)* — `vibelangHmr?: VibelangHmrGuardOptions | false`, `tokens?: DesignTokensOptions | false`, `mobile?: MobileHmrOptions | false` · [vite.ts:63–70](../../../../packages/vibestack/src/vite.ts#L63-L70)
- **`AnyModuleNode`** *(type)* — ModuleNode | EnvironmentModuleNode · [vite.ts:208](../../../../packages/vibestack/src/vite.ts#L208)
- **`CachedDep`** *(interface)* — readonly `file: string`, readonly `paths: readonly string[]` · [vite.ts:210–213](../../../../packages/vibestack/src/vite.ts#L210-L213)
- **`DepCacheEntry`** *(interface)* — readonly `stamp: string`, readonly `deps: readonly CachedDep[]` · [vite.ts:215–218](../../../../packages/vibestack/src/vite.ts#L215-L218)
- **`VibeLoadResult`** *(type)* — { code?: string; map?: unknown } | string | null | undefined · [vite.ts:328](../../../../packages/vibestack/src/vite.ts#L328)
- **`ChannelListener`** *(type)* — (payload: unknown) => void · [vite.ts:329](../../../../packages/vibestack/src/vite.ts#L329)
- **`EnvVibeState`** *(interface)* — `compileRev: number`, `lastVibeFailed: boolean`, `compiledCode: Map<string, string>`, `prefetchedLoad: Map<string, { rev: number; result: VibeLoadResult; watchFiles: string[]…` · [vite.ts:402–407](../../../../packages/vibestack/src/vite.ts#L402-L407)

## Behavior

### `slash(filePath)`

*Takes `filePath` (`string`); returns `string`.*

Returns the result of `filePath.replaceAll("\\", "/")`.

*Source: [vite.ts:123–125](../../../../packages/vibestack/src/vite.ts#L123-L125)*

### `cleanId(id)`

*Takes `id` (`string`); returns `string`.*

Calls `id.indexOf("?")` (as `idx`), then returns `idx < 0 ? id : id.slice(0, idx)`.

*Source: [vite.ts:127–130](../../../../packages/vibestack/src/vite.ts#L127-L130)*

### `canonicalPaths(filePath)`

*Takes `filePath` (`string`); returns `string[]`.*

- Calls `slash(path.resolve(filePath))` (as `resolved`).
- **Tries the following:**
  - Calls `slash(fs.realpathSync(filePath))` (as `real`).
  - Returns `real === resolved ? [resolved] : [resolved, real]`.
  **On failure:**
    - Returns `[resolved]`.

*Source: [vite.ts:132–140](../../../../packages/vibestack/src/vite.ts#L132-L140)*

### `isVibeFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

Calls `slash(filePath)` (as `normalized`), then returns `VIBE_EXT.test(normalized) || VIBE_MODULE_OUTPUT.test(normalized)`.

*Source: [vite.ts:142–145](../../../../packages/vibestack/src/vite.ts#L142-L145)*

### `vibeCacheKey(idOrFile)`

*Takes `idOrFile` (`string`); returns `string`.*

Calls `cleanId(idOrFile)` (as `cleaned`), sets `source` to `cleaned.endsWith(".vibex.jsx") && !fs.existsSync(cleaned) && fs.existsSync(cleaned.…`, and returns the result of `slash(path.resolve(source))`.

*Source: [vite.ts:147–153](../../../../packages/vibestack/src/vite.ts#L147-L153)*

### `isNativeVibeDecl(filePath, specifier)`

*Takes `filePath` (`string`) and `specifier` (`string`); returns `boolean`.*

- Sets `text` to `undefined`.
- Tries to updates `text = fs.readFileSync(filePath, "utf8")`; if that fails, returns `false`.
- Sets `quoted` to ``"${specifier}"``.
- Returns `text === `export * from ${quoted};\n` || text === `export * from ${quoted};\nexport { def…`.

*Source: [vite.ts:155–166](../../../../packages/vibestack/src/vite.ts#L155-L166)*

### `isGeneratedVibeDecl(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Calls `slash(filePath)` (as `normalized`).
- Returns `true` if `VIBE_DECL_DIR.test(normalized)` or `VIBE_SIDECAR_TMP.test(normalized)`.
- Returns `true` if `normalized` ends with `".d.vibe.ts"` or `normalized` ends with `".d.vibex.ts"`.
- **If** `normalized` ends with `".d.ts"` and `!/\.d\.[^./\\]+\.ts$/.test(normalized)`:
  - Calls `filePath.slice(0, -".d.ts".length)` (as `stem`).
  - **For each `ext` in `[".vibe", ".vibex"]`:**
    - Returns `true` if `fs.existsSync(stem + ext)` and `isNativeVibeDecl(filePath, `./${path.basename(stem)}${ext}`)`.
- Returns `false`.

*Source: [vite.ts:168–181](../../../../packages/vibestack/src/vite.ts#L168-L181)*

### `isCompilerCacheFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

Sets `dir` to `process.env.VIBELANG_CACHE_DIR`, then returns `Boolean(dir) && path.dirname(path.resolve(filePath)) === path.resolve(dir!) && /^[A-Za-z0…`.

*Source: [vite.ts:183–186](../../../../packages/vibestack/src/vite.ts#L183-L186)*

### `resolveRelativeImport(fromFile, specifier)`

*Takes `fromFile` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Returns `undefined` if `specifier` does not start with `"."`.
- Calls `path.resolve(path.dirname(fromFile), specifier)` (as `base`).
- Sets `candidates` to `[]`.
- **If** `/\.[cm]?jsx?$/.test(base)`:
  - Calls `base.replace(/\.[cm]?jsx?$/, "")` (as `stem`).
  - **For each `ext` in `[".ts", ".tsx", ".vibe", ".vibex", ".mts", ".cts"]`:**
    - Appends `stem + ext` to `candidates`.
- **For each `ext` in `RESOLVE_EXTS`:**
  - Appends `base + ext` to `candidates`.
- **For each `index` in `INDEX_FILES`:**
  - Appends `path.join(base, index)` to `candidates`.
- **For each `candidate` in `candidates`:**
  - Tries to returns `candidate` if `fs.statSync(candidate).isFile()`; if that fails, skips to the next iteration.
- Returns `undefined`.

*Source: [vite.ts:188–206](../../../../packages/vibestack/src/vite.ts#L188-L206)*

### `extractRelativeSpecifiers(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets `specs` to `new Set<string>()`.
- **For each `re` in `[SIDE_EFFECT_IMPORT, FROM_IMPORT, DYNAMIC_IMPORT]`:**
  - Updates `re.lastIndex = 0`.
  - Sets `match` to `undefined`.
  - **For (match = re.exec(text)) !== null:**
    - Sets `spec` to `match[1]`.
    - If `spec` and `spec` starts with `"."`, calls `specs.add(spec)`.
- Returns `[...specs]`.

*Source: [vite.ts:220–231](../../../../packages/vibestack/src/vite.ts#L220-L231)*

### `createVibeDepTracker()`

*Returns `{ isTransitiveDep: (vibeFiles: Iterable<string>, targetPaths: ReadonlySet<string>) => boolean; }`.*

- Sets `cache` to `new Map<string, DepCacheEntry>()`.
- Helper **`directDeps(filePath)`:**
  - Sets `stamp` to `undefined`.
  - **Tries the following:**
    - Calls `fs.statSync(filePath)` (as `stat`).
    - Updates `stamp = `${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
    **On failure:**
      - Removes `filePath` from `cache`.
      - Returns `[]`.
  - Calls `cache.get(filePath)` (as `hit`).
  - Returns `hit.deps` if `hit` and `hit.stamp` is `stamp`.
  - Sets `text` to `undefined`.
  - Tries to updates `text = fs.readFileSync(filePath, "utf8")`; if that fails, returns `[]`.
  - Sets `deps` to `[]`.
  - **For each `spec` in `extractRelativeSpecifiers(text)`:**
    - Calls `resolveRelativeImport(filePath, spec)` (as `resolved`).
    - If `resolved`, appends `{ file: resolved, paths: canonicalPaths(resolved) }` to `deps`.
  - If `cache.size` is at least `DEP_CACHE_LIMIT`, calls `cache.clear()`.
  - Saves `filePath` in `cache`.
  - Returns `deps`.
- Helper **`isTransitiveDep(vibeFiles, targetPaths)`:**
  - Sets `visited` to `new Set<string>()`.
  - Sets `queue` to `[]`.
  - **For each `file` in `vibeFiles`:**
    - Appends `file` to `queue`.
  - **For queue.length > 0:**
    - Calls `queue.pop()` (as `current`).
    - **For each `dep` in `directDeps(current)`:**
      - **For each `p` in `dep.paths`:**
        - Returns `true` if `targetPaths` already contains `p`.
      - Sets `key` to `dep.paths[0]`.
      - **If** `visited` does not contain `key`:
        - Calls `visited.add(key)`.
        - Appends `dep.file` to `queue`.
  - Returns `false`.
- Returns `{ isTransitiveDep }`.

*Source: [vite.ts:233–284](../../../../packages/vibestack/src/vite.ts#L233-L284)*

### `hasVibeImporter(modules)`

*Takes `modules` (`readonly AnyModuleNode[]`); returns `boolean`.*

- Sets `visited` to `new Set<AnyModuleNode>()`.
- Sets `stack` to `[...modules]`.
- **For stack.length > 0:**
  - Calls `stack.pop()` (as `mod`).
  - If `visited` already contains `mod`, skips to the next iteration.
  - Calls `visited.add(mod)`.
  - **For each `importer` in `mod.importers`:**
    - Returns `true` if `importer.file` and `isVibeFile(importer.file)`.
    - Appends `importer` to `stack`.
- Returns `false`.

*Source: [vite.ts:286–299](../../../../packages/vibestack/src/vite.ts#L286-L299)*

### `loadedVibeFiles(graph)`

*Takes `graph` (`{ idToModuleMap: Map<string, AnyModuleNode> } | undefined`); returns `string[]`.*

- Returns `[]` if `graph` is missing or false.
- Sets `files` to `new Set<string>()`.
- **For each `mod` in `graph.idToModuleMap.values()`:**
  - If `mod.file` and `isVibeFile(mod.file)`, calls `files.add(mod.file)`.
- Returns `[...files]`.

*Source: [vite.ts:301–308](../../../../packages/vibestack/src/vite.ts#L301-L308)*

### `extractHook(hook)`

*Takes `hook` (`Fn | { handler: Fn } | undefined`); returns `Fn | undefined`.*

Returns `undefined` if `hook` is missing or false, then returns `typeof hook === "function" ? hook : hook.handler`.

*Source: [vite.ts:310–313](../../../../packages/vibestack/src/vite.ts#L310-L313)*

### `replaceHook(target, key, wrapped)`

*Takes `target` (`Record<string, unknown>`), `key` (`string`), and `wrapped` (`Fn`).*

- Sets `existing` to `target[key]`.
- **If** `existing` is an object and `existing` is not null and `"handler" in existing`:
  - Updates `(existing as { handler: Fn }).handler = wrapped`.
- **Otherwise:**
  - Updates `target[key] = wrapped`.

*Source: [vite.ts:315–326](../../../../packages/vibestack/src/vite.ts#L315-L326)*

### `runWithVibeErrorSpy(channel, work, onError)`

*Takes `channel` (`{ send?: (payload: unknown) => void } | undefined`), `work` (`() => Promise<T>`), and `onError` (`() => void`); asynchronously returns `Promise<{ result: T; sentVibeError: boolean; }>`.*

- Sets `sentVibeError` to `false`.
- Sets `listeners` to `undefined`.
- Sets `onSend` to `undefined`.
- **If** `channel` and `channel.send` is a function:
  - Updates `listeners = channelListeners.get(channel)`.
  - **If** `listeners` is missing or false:
    - Updates `listeners = new Set()`.
    - Saves `channel` in `channelListeners`.
    - Sets `rawSend` to `channel.send`.
    - Sets `active` to `listeners`.
    - Updates `channel.send = function spiedSend(this: unknown, payload: unknown) { for (…`.
  - Updates `onSend = (payload: unknown) => { if ( typeof payload === "object" &&…`.
  - Calls `listeners.add(onSend)`.
- **Tries the following:**
  - Awaits `work()` (as `result`).
  - Returns `{ result, sentVibeError }`.
  **If `error (error)` occurs:**
    - Calls `onError()`.
    - Throws `error`.
  **Always afterwards:** if `listeners` and `onSend`, removes `onSend` from `listeners`.

*Source: [vite.ts:332–373](../../../../packages/vibestack/src/vite.ts#L332-L373)*

### `hasCustomVibeQuery(id)`

*Takes `id` (`string`); returns `boolean`.*

- Calls `id.indexOf("?")` (as `queryIndex`).
- Returns `false` if `queryIndex` is below `0`.
- Calls `id.slice(queryIndex + 1)` (as `rawQuery`).
- Returns `false` if `rawQuery` is missing or false.
- **For each `part` in `rawQuery.split("&")`:**
  - If `part` is missing or false, skips to the next iteration.
  - Calls `part.indexOf("=")` (as `eq`).
  - Sets `key` to `part.slice(0, eq)` when `eq` is at least `0`, otherwise `part`.
  - Returns `true` if `ALLOWED_VIBE_QUERY_PARAMS` does not contain `key`.
- Returns `false`.

*Source: [vite.ts:382–394](../../../../packages/vibestack/src/vite.ts#L382-L394)*

### `cloneVibeLoadResult(result)`

*Takes `result` (`VibeLoadResult`); returns `VibeLoadResult`.*

Returns `result` if `result` is a string or `result` is missing or false, sets `map` to `{ ...result.map }` when `result.map` and `result.map` is an object, otherwise `result.map`, and returns `{ ...result, ...(map !== undefined ? { map } : {}) }`.

*Source: [vite.ts:396–400](../../../../packages/vibestack/src/vite.ts#L396-L400)*

### `vibelangHmrGuard(options?)`

Guards `vibelang-vite` during `vite` dev so edits to unrelated `.tsx`/`.ts` files (or to `.ts` files whose `.vibe` dependents compile to identical JavaScript) do not trigger redundant VibeLang project compiles or unnecessary full reloads; unchanged `.vibe` outputs fall through to React Fast Refresh.

*Takes optional `options` (`VibelangHmrGuardOptions`); returns `Plugin`.*

- Sets `enabled` to `options.enabled ?? true`.
- Calls `createVibeDepTracker()` (as `depTracker`).
- Sets `envStates` to `new Map<string, EnvVibeState>()`.
- Sets `getEnvState` to `(name?: string): EnvVibeState => { const key = name ?? "client"; let state = envSta…`.
- Sets `anyEnvFailed` to `() => { for (const state of envStates.values()) if (state.lastVibeFailed) return tr…`.
- Sets `bumpAllEnvs` to `() => { for (const state of envStates.values()) { state.compileRev++; state.prefetc…`.
- Sets `lastGraph` to `undefined`.
- Helper **`isRelevantToVibe(file, modules, graph, failed)`:**
  - Calls `slash(file)` (as `normalized`).
  - Returns `false` if `NON_VIBE_FILE.test(normalized)` or `IGNORED_JSON.test(normalized)`.
  - Returns `true` if `failed`.
  - Returns `true` if `isVibeFile(normalized)` or `CONFIG_JSON.test(normalized)`.
  - Returns `false` if `!WATCHED_SCRIPT.test(normalized)` and `normalized` does not end with `".json"`.
  - Returns `true` if `modules` is non-empty and `hasVibeImporter(modules)`.
  - Calls `loadedVibeFiles(graph)` (as `vibes`).
  - Returns `false` if `vibes` is empty.
  - Sets `targetPaths` to `new Set(canonicalPaths(file))`.
  - Returns the result of `depTracker.isTransitiveDep(vibes, targetPaths)`.
- **`configureServer(server)`** — Updates `lastGraph = server.environments?.client?.moduleGraph ?? server.moduleGr…`.
- **`configResolved(config)`:**
  - Returns if `enabled` is missing or false.
  - Finds the matching item in `config.plugins` ((plugin) => plugin.name === "vibelang") (as `vibePlugin`).
  - Returns if `vibePlugin` is missing or false or `wrappedVibelangPlugins` already contains `vibePlugin`.
  - Calls `wrappedVibelangPlugins.add(vibePlugin)`.
  - Sets `mutable` to `vibePlugin`.
  - Calls `extractHook<(this: unknown, id: string) => Promise<VibeLoadResult>>(vibePlugin.load as …` (as `origLoad`).
  - Calls `extractHook< (this: { environment?: { moduleGraph: { idToModuleMap: Map<string, AnyModu…` (as `origHotUpdate`).
  - Calls `extractHook< (this: unknown, ctx: HmrContext) => Promise<ModuleNode[] | void> >(vibePlu…` (as `origHandleHotUpdate`).
  - Calls `extractHook<(this: unknown, id: string, change: { event: string }) => void>( vibePlugin…` (as `origWatchChange`).
  - If `origLoad`, calls `replaceHook(mutable, "load", async function wrappedLoad( this: { addWatchFile?: (file: …`.
  - If `origWatchChange`, calls `replaceHook(mutable, "watchChange", function wrappedWatchChange(this: unknown, id: stri…`.
  - Helper **`probeVibeLoad(env, modId, modKey, rev, pluginCtx)`:**
    - Calls `hasCustomVibeQuery(modId)` (as `customQuery`).
    - **If** `customQuery` is missing or false:
      - Calls `env.prefetchedLoad.get(modKey)` (as `existing`).
      - Returns `typeof existing.result === "string" ? existing.result : existing.result?.code` if `existing` and `existing.rev` is `rev`.
    - Sets `watchFiles` to `[]`.
    - Sets `baseCtx` to `pluginCtx` when `pluginCtx` and `pluginCtx` is an object, otherwise `Object.prototype`.
    - Calls `Object.assign(Object.create(baseCtx), { addWatchFile(file: string) { watchFiles.push(fi…` (as `probeCtx`).
    - Awaits `origLoad!.call(probeCtx, modId)` (as `next`).
    - Sets `nextCode` to `next` when `next` is a string, otherwise `next?.code`.
    - If `customQuery` is missing or false and `nextCode` is a string and `rev` is `env.compileRev`, saves `modKey` in `env.prefetchedLoad`.
    - Returns `nextCode`.
  - Helper **`filterUnchangedVibeOutputs(env, file, contextModules, returned, sentVibeError, rev, pluginCtx)`:**
    - Returns `undefined` if `returned` is missing.
    - **If** `returned` is empty:
      - If `sentVibeError` and `rev` is `env.compileRev`, updates `env.lastVibeFailed = true`.
      - Returns `returned`.
    - If `rev` is `env.compileRev`, updates `env.lastVibeFailed = false`.
    - Returns `returned` if `origLoad` is missing or false.
    - Sets `editedCanonical` to `new Set(canonicalPaths(file))`.
    - Calls `isVibeFile(file)` (as `editedIsVibe`).
    - Sets `kept` to `[]`.
    - Sets `changedVibeCount` to `0`.
    - **For each `mod` in `returned`:**
      - **If** `mod.file` is missing or false or `!isVibeFile(mod.file)`:
        - Appends `mod` to `kept`.
        - Skips to the next iteration.
      - Sets `modId` to `mod.id ?? mod.file`.
      - Calls `vibeCacheKey(modId)` (as `modKey`).
      - Sets `isEdited` to `editedIsVibe && (editedCanonical.has(modKey) || editedCanonical.has(slash(path.reso…`.
      - Sets `previous` to `undefined` when `isEdited`, otherwise `env.compiledCode.get(modKey)`.
      - **If** `isEdited` is missing or false and `previous` is missing:
        - Appends `mod` to `kept`.
        - Increments `changedVibeCount`.
        - Skips to the next iteration.
      - **Tries the following:**
        - Awaits `probeVibeLoad(env, modId, modKey, rev, pluginCtx)` (as `nextCode`).
        - **If** `isEdited` is missing or false and `nextCode` is a string and `nextCode` is `previous`:
          - If `rev` is `env.compileRev`, removes `modKey` from `env.prefetchedLoad`.
          - Skips to the next iteration.
        - If `nextCode` is a string and `rev` is `env.compileRev`, saves `modKey` in `env.compiledCode`.
        **On failure:**
          - If `rev` is `env.compileRev`, updates `env.lastVibeFailed = true`.
      - Appends `mod` to `kept`.
      - Increments `changedVibeCount`.
    - Returns `contextModules.length > 0 ? undefined : kept` if `editedIsVibe` is missing or false and `changedVibeCount` is `0`.
    - Returns `kept`.
  - Helper **`runGuardedHotUpdate(envName, file, contextModules, graph, channel, pluginCtx, invokeOrig)`:**
    - Returns `[]` if `isCompilerCacheFile(file)` or `isGeneratedVibeDecl(file)`.
    - Returns `[]` if `envName` is not "client" and `contextModules` is empty.
    - If `graph`, updates `lastGraph = graph`.
    - Calls `getEnvState(envName)` (as `env`).
    - Returns `undefined` if `!isRelevantToVibe(file, contextModules, graph ?? lastGraph, env.lastVibeFailed)`.
    - Sets `rev` to `++env.compileRev`.
    - Calls `env.prefetchedLoad.clear()`.
    - Awaits `runWithVibeErrorSpy(channel, invokeOrig, () => { if (rev === env.compileRev) env.lastVi…` (as `{ result, sentVibeError }`).
    - Returns the result of `filterUnchangedVibeOutputs(env, file, contextModules, result, sentVibeError, rev, plugi…`.
  - If `origHotUpdate`, calls `replaceHook(mutable, "hotUpdate", async function wrappedHotUpdate( this: { environment?…`.
  - If `origHandleHotUpdate`, calls `replaceHook(mutable, "handleHotUpdate", async function wrappedHandleHotUpdate(this: unk…`.

*Source: [vite.ts:414–656](../../../../packages/vibestack/src/vite.ts#L414-L656)*

### `discoverTokensFile(root, configured?)`

*Takes `root` (`string`) and optional `configured` (`string`); returns `string | undefined`.*

- **If** `configured`:
  - Calls `path.resolve(root, configured)` (as `resolved`).
  - **If** `fs.existsSync(resolved)` and `fs.statSync(resolved).isDirectory()`:
    - Calls `path.join(resolved, "tokens.json")` (as `nested`).
    - Returns `fs.existsSync(nested) ? nested : undefined`.
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
- Calls `path.resolve(root)` (as `dir`).
- **For let depth = 0; depth < 4; depth++:**
  - **For each `candidate` in `[ path.join(dir, "tokens.json"), path.join(dir, "packages",…`:**
    - Returns `candidate` if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)` (as `parent`).
  - If `parent` is `dir`, exits the loop.
  - Updates `dir = parent`.
- Returns `undefined`.

*Source: [vite.ts:658–680](../../../../packages/vibestack/src/vite.ts#L658-L680)*

### `readTextOrUndefined(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Tries to returns the result of `fs.readFileSync(file, "utf8")`; if that fails, returns `undefined`.

*Source: [vite.ts:682–688](../../../../packages/vibestack/src/vite.ts#L682-L688)*

### `writeFileAtomicIfChanged(file, text, shouldCommit, beforeRename?)`

*Takes `file` (`string`), `text` (`string`), `shouldCommit` (`() => boolean`), and optional `beforeRename` (`() => void`).*

- Returns if `!shouldCommit()`.
- Awaits `fsp.readFile(file, "utf8").catch(() => undefined)` (as `existing`).
- Returns if `existing` is `text`.
- Awaits `fsp.mkdir(path.dirname(file), { recursive: true })`.
- Sets `tmp` to ``${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp``.
- **Tries the following:**
  - Writes `tmp` (text) to `fsp`.
  - **If** `!shouldCommit()`:
    - Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
    - Returns.
  - Calls `beforeRename?.()`.
  - Awaits `fsp.rename(tmp, file)`.
  **If `error (error)` occurs:**
    - Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
    - Throws `error`.

*Source: [vite.ts:690–708](../../../../packages/vibestack/src/vite.ts#L690-L708)*

### `designTokensClientSource(initialCss)`

*Takes `initialCss` (`string`); returns `string`.*

Returns the result of `[ `const INITIAL_TOKENS_CSS = ${JSON.stringify(initialCss)};`, `let pendingObserver = n…`.

*Source: [vite.ts:710–756](../../../../packages/vibestack/src/vite.ts#L710-L756)*

### `invalidateGeneratedCss(server, targetFiles, broadcast?)`

*Takes `server` (`ViteDevServer`), `targetFiles` (`ReadonlySet<string>`), and optional `broadcast` (`boolean`).*

- Sets `graph` to `server.environments?.client?.moduleGraph ?? server.moduleGraph`.
- Calls `Date.now()` (as `now`).
- Sets `toUpdate` to `new Set<AnyModuleNode>()`.
- Sets `visitCssImporters` to `(mod: AnyModuleNode) => { if (toUpdate.has(mod)) return; toUpdate.add(mod); for (co…`.
- **For each `target` in `targetFiles`:**
  - Calls `graph.getModulesByFile(target)` (as `mods`).
  - If `mods` is missing or false, skips to the next iteration.
  - **For each `mod` in `mods`:**
    - Calls `visitCssImporters(mod)`.
- **If** `toUpdate.size` is `0`:
  - **For each `mod` in `graph.idToModuleMap.values()`:**
    - If `mod.file` and `/\.css$/i.test(mod.file)` and `!slash(mod.file).includes("/node_modules/")`, calls `visitCssImporters(mod)`.
- **For each `mod` in `toUpdate`:**
  - **If** `server.environments?.client?.moduleGraph`:
    - Calls `server.environments.client.moduleGraph.invalidateModule(mod as EnvironmentModuleNode, u…`.
  - **Otherwise:**
    - Calls `server.moduleGraph.invalidateModule(mod as ModuleNode, undefined, now, true)`.
- Returns if `broadcast` is missing or false.
- Calls `[...toUpdate] .filter((mod) => { if (!mod.url || !/\.css(?:\?|$)/i.test(mod.url) || mod…` (as `updates`).
- **If** `updates` is non-empty:
  - Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
  - Calls `channel.send({ type: "update", updates })`.

*Source: [vite.ts:758–807](../../../../packages/vibestack/src/vite.ts#L758-L807)*

### `watchTokensPath(file, onTrigger)`

*Takes `file` (`string`) and `onTrigger` (`() => void`); returns `() => void`.*

- Calls `path.dirname(file)` (as `dir`).
- Calls `path.basename(file)` (as `baseName`).
- Sets `dirWatcher` to `undefined`.
- Sets `fileWatcher` to `undefined`.
- Sets `retryTimer` to `undefined`.
- Sets `closed` to `false`.
- Sets `scheduleReattach` to `(attempt = 0) => { if (closed || attempt > 4) return; if (retryTimer) clearTimeout(…`.
- Sets `attachFile` to `(attempt = 0) => { if (closed) return; fileWatcher?.close(); fileWatcher = undefine…`.
- **Tries the following:**
  - Updates `dirWatcher = fs.watch(dir, { persistent: false }, (_eventType, filename)…`.
  - Calls `dirWatcher.on("error", () => { dirWatcher?.close(); dirWatcher = undefined; })`.
  **On failure:**
    - Updates `dirWatcher = undefined`.
- Calls `attachFile(0)`.
- Updates `closed = true`.
- **If** `retryTimer`:
  - Calls `clearTimeout(retryTimer)`.
  - Updates `retryTimer = undefined`.
- Closes `dirWatcher`.
- Updates `dirWatcher = undefined`.
- Closes `fileWatcher`.
- Updates `fileWatcher = undefined`.

*Source: [vite.ts:809–880](../../../../packages/vibestack/src/vite.ts#L809-L880)*

### `designTokens(options?)`

Watches `tokens.json` during `vite` dev and regenerates `generated/{tokens,theme}.css` via two-tier HMR: value-only edits swap `<style data-vibestack-tokens>` in milliseconds without rebuilding Tailwind, while structural edits trigger a targeted `js-update`/`css-update`.

*Takes optional `options` (`DesignTokensOptions`); returns `Plugin`.*

- Calls `process.cwd()` (as `root`).
- Sets `base` to `""`.
- Sets `tokensFile` to `undefined`.
- Sets `tokensDir` to `undefined`.
- Sets `generatedTokensFile` to `undefined`.
- Sets `generatedThemeFile` to `undefined`.
- Sets `tokensCanonical` to `new Set<string>()`.
- Sets `generatedTokensCanonical` to `new Set<string>()`.
- Sets `generatedThemeCanonical` to `new Set<string>()`.
- Sets `generatedCssCanonical` to `new Set<string>()`.
- Sets `errorShown` to `false`.
- Sets `lastErrorStamp` to `undefined`.
- Sets `lastBuiltContent` to `undefined`.
- Sets `lastBuiltStamp` to `undefined`.
- Sets `lastThemeCss` to `undefined`.
- Sets `lastTokensCss` to `undefined`.
- Sets `fastPathCss` to `""`.
- Sets `generatedWrites` to `new Map<string, string>()`.
- Sets `persistGen` to `0`.
- Calls `Promise.resolve()` (as `persistQueue`).
- Sets `enoentRetry` to `undefined`.
- Sets `detachWatcher` to `undefined`.
- Helper **`resolveTokens(baseRoot)`:**
  - Updates `root = baseRoot`.
  - Calls `generatedWrites.clear()`.
  - Updates `tokensFile = discoverTokensFile(root, options.tokens)`.
  - **If** `tokensFile` is missing or false:
    - Updates `tokensDir = undefined`.
    - Updates `generatedTokensFile = undefined`.
    - Updates `generatedThemeFile = undefined`.
    - Updates `tokensCanonical = new Set()`.
    - Updates `generatedTokensCanonical = new Set()`.
    - Updates `generatedThemeCanonical = new Set()`.
    - Updates `generatedCssCanonical = new Set()`.
    - Returns.
  - Updates `tokensDir = path.dirname(tokensFile)`.
  - Calls `path.join(tokensDir, "generated")` (as `generatedDir`).
  - Updates `generatedTokensFile = path.join(generatedDir, "tokens.css")`.
  - Updates `generatedThemeFile = path.join(generatedDir, "theme.css")`.
  - Updates `tokensCanonical = new Set(canonicalPaths(tokensFile))`.
  - Updates `generatedTokensCanonical = new Set(canonicalPaths(generatedTokensFile))`.
  - Updates `generatedThemeCanonical = new Set(canonicalPaths(generatedThemeFile))`.
  - Updates `generatedCssCanonical = new Set([...generatedTokensCanonical, ...generatedThemeCano…`.
  - If `lastThemeCss` is missing, updates `lastThemeCss = readTextOrUndefined(generatedThemeFile)`.
  - If `lastTokensCss` is missing, updates `lastTokensCss = readTextOrUndefined(generatedTokensFile)`.
- Helper **`invalidateVirtualTokensModule(server)`:**
  - Sets `envGraph` to `server.environments?.client?.moduleGraph`.
  - **If** `envGraph`:
    - Calls `envGraph.getModuleById(RESOLVED_TOKENS_HMR)` (as `mod`).
    - If `mod`, calls `envGraph.invalidateModule(mod, undefined, Date.now(), true)`.
    - Returns.
  - Calls `server.moduleGraph.getModuleById(RESOLVED_TOKENS_HMR)` (as `mod`).
  - If `mod`, calls `server.moduleGraph.invalidateModule(mod, undefined, Date.now(), true)`.
- Helper **`persistFastPath(server, dir, tokensCssText, tokens, gen)`:**
  - Calls `path.join(dir, "generated", "tokens.css")` (as `tokensOut`).
  - Calls `path.join(dir, "design.md")` (as `designFile`).
  - Sets `stillCurrent` to `() => gen === persistGen`.
  - Updates `persistQueue = persistQueue.then(async () => { if (!stillCurrent()) return…`.
- Helper **`rebuildTokens(server, allowTransientRetry)`:**
  - Returns `false` if `tokensFile` is missing or false or `tokensDir` is missing or false.
  - Sets `currentStamp` to `undefined`.
  - **Tries the following:**
    - Calls `fs.statSync(tokensFile)` (as `stat`).
    - Sets `stamp` to ``${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
    - Updates `currentStamp = stamp`.
    - Returns `false` if `stamp` is `lastBuiltStamp`.
    - Calls `fs.readFileSync(tokensFile, "utf8")` (as `text`).
    - Updates `lastBuiltStamp = stamp`.
    - Returns `false` if `text` is `lastBuiltContent` and `errorShown` is missing or false.
    - Calls `parseTokens(JSON.parse(text))` (as `tokens`).
    - Calls `tokensCss(tokens)` (as `nextTokensCss`).
    - Calls `themeCss(tokens)` (as `nextThemeCss`).
    - Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
    - Sets `gen` to `++persistGen`.
    - Updates `lastErrorStamp = undefined`.
    - **If** `errorShown` is missing or false and `lastThemeCss` is present and `nextThemeCss` is `lastThemeCss`:
      - Updates `lastBuiltContent = text`.
      - **If** `nextTokensCss` is not `lastTokensCss`:
        - Updates `lastTokensCss = nextTokensCss`.
        - Updates `fastPathCss = nextTokensCss`.
        - Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: nextTokensCss } …`.
        - Calls `invalidateVirtualTokensModule(server)`.
      - Calls `persistFastPath(server, tokensDir, nextTokensCss, tokens, gen)`.
      - Returns `true`.
    - Updates `errorShown = false`.
    - Updates `fastPathCss = ""`.
    - Calls `buildTokenProject(tokensDir, tokens)` (as `written`).
    - If `generatedTokensFile` and `written.includes(generatedTokensFile)`, saves `generatedTokensFile` in `generatedWrites`.
    - If `generatedThemeFile` and `written.includes(generatedThemeFile)`, saves `generatedThemeFile` in `generatedWrites`.
    - Updates `lastBuiltContent = text`.
    - Updates `lastThemeCss = nextThemeCss`.
    - Updates `lastTokensCss = nextTokensCss`.
    - Calls `invalidateVirtualTokensModule(server)`.
    - Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: "" } })`.
    - Calls `invalidateGeneratedCss(server, generatedCssCanonical)`.
    - Returns `true`.
    **If `error (error)` occurs:**
      - Sets `code` to `(error as NodeJS.ErrnoException | undefined)?.code`.
      - **If** `code` is "ENOENT" and `allowTransientRetry`:
        - If `enoentRetry`, calls `clearTimeout(enoentRetry)`.
        - Updates `enoentRetry = setTimeout(() => { enoentRetry = undefined; if (tokensFile …`.
        - Calls `enoentRetry.unref?.()`.
        - Returns `false`.
      - Updates `errorShown = true`.
      - Updates `lastBuiltContent = undefined`.
      - Updates `lastBuiltStamp = undefined`.
      - Returns `false` if `currentStamp` is present and `currentStamp` is `lastErrorStamp`.
      - Updates `lastErrorStamp = currentStamp`.
      - Sets `message` to `error.message` when `error instanceof Error`, otherwise `String(error)`.
      - Calls `server.config.logger.error(`[vibestack:design-tokens] ${message}`)`.
      - Sets `channel` to `server.environments?.client?.hot ?? server.ws`.
      - Calls `channel.send({ type: "error", err: { message: `Design tokens error: ${message}`, stack:…`.
      - Returns `false`.
- **`configResolved(config)`** — Updates `base = normalizeBasePrefix(config.base || "/")`, then calls `resolveTokens(config.root)`.
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates `detachWatcher = undefined`.
  - Calls `resolveTokens(server.config.root)`.
  - Returns if `tokensFile` is missing or false.
  - Calls `server.watcher.add(tokensFile)`.
  - Sets `onChange` to `(file: string) => { if (canonicalPaths(file).some((p) => tokensCanonical.has(p))) r…`.
  - Calls `server.watcher.on("change", onChange)`.
  - Calls `server.watcher.on("add", onChange)`.
  - Calls `watchTokensPath(tokensFile, () => rebuildTokens(server))` (as `stopDirect`).
  - Updates `detachWatcher = () => { if (enoentRetry) { clearTimeout(enoentRetry); enoen…`.
  - Calls `server.httpServer?.once("close", () => { detachWatcher?.(); detachWatcher = undefined; …`.
- **`closeWatcher()`** — Calls `detachWatcher?.()`, then updates `detachWatcher = undefined`.
- **`resolveId(id)`** — Returns `RESOLVED_TOKENS_HMR` if `tokensFile` and `id` is `VIRTUAL_TOKENS_HMR` or `id` is `${base}${VIRTUAL_TOKENS_HMR}`, then returns `undefined`.
- **`load(id)`** — Returns `undefined` if `id` is not `RESOLVED_TOKENS_HMR`, then returns the result of `designTokensClientSource(fastPathCss)`.
- **`transformIndexHtml()`** — Returns `undefined` if `tokensFile` is missing or false, then returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_TOKENS_HMR}` }, inject…`.
- **`hotUpdate(context)`:**
  - Returns `undefined` if `tokensFile` is missing or false.
  - Calls `canonicalPaths(context.file)` (as `paths`).
  - **If** `paths.some((p) => tokensCanonical.has(p))`:
    - Returns `undefined` if `this?.environment` and `this.environment.name` is not "client".
    - Calls `rebuildTokens(context.server)`.
    - Returns `context.modules.length === 0 ? [] : undefined`.
  - Sets `file` to `generatedTokensFile` when `paths.some((p) => generatedTokensCanonical.has(p))`, otherwise `paths.so…`.
  - Returns `undefined` if `file` is missing or false.
  - Calls `generatedWrites.get(file)` (as `expected`).
  - Returns `undefined` if `expected` is missing.
  - Returns `[]` if `readTextOrUndefined(file)` is `expected`.
  - Removes `file` from `generatedWrites`.
  - Returns `undefined`.

*Source: [vite.ts:887–1124](../../../../packages/vibestack/src/vite.ts#L887-L1124)*

### `normalizeBasePrefix(rawBase)`

*Takes `rawBase` (`string`); returns `string`.*

Returns `""` if `rawBase` is missing or false or `rawBase` is "/" or `rawBase` starts with `"."`, then returns the result of `rawBase.replace(/\/$/, "")`.

*Source: [vite.ts:1126–1129](../../../../packages/vibestack/src/vite.ts#L1126-L1129)*

### `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, basePrefix)`

*Takes `epoch` (`string`), `safeAreaOverlay` (`boolean`), `wakeReconnect` (`boolean`), and `basePrefix` (`string`); returns `string`.*

- Sets `epochUrl` to ``${basePrefix}${HMR_EPOCH_PATH}``.
- Sets `lines` to `[]`.
- If `safeAreaOverlay`, appends ``const OVERLAY_CSS = \`.backdrop { padding: max(env(safe-ar…` to `lines`.
- If `wakeReconnect`, appends ``const INITIAL_EPOCH = ${JSON.stringify(epoch)};`` to `lines`.
- If `safeAreaOverlay` or `wakeReconnect`, appends ``if (import.meta.hot) {`` to `lines`.
- Returns ``${lines.join("\n")}\n``.

*Source: [vite.ts:1131–1248](../../../../packages/vibestack/src/vite.ts#L1131-L1248)*

### `packageNameOf(spec)`

*Takes `spec` (`string`); returns `string`.*

Calls `spec.split("/")` (as `parts`), then returns `spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]`.

*Source: [vite.ts:1252–1255](../../../../packages/vibestack/src/vite.ts#L1252-L1255)*

### `readDeclaredDeps(pkgJsonPath)`

*Takes `pkgJsonPath` (`string`); returns `Record<string, string>`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"))` (as `raw`).
  - Returns `{ ...raw.dependencies, ...raw.devDependencies }`.
  **On failure:**
    - Returns `{}`.

*Source: [vite.ts:1257–1267](../../../../packages/vibestack/src/vite.ts#L1257-L1267)*

### `findWorkspacePackageJson(root, name)`

*Takes `root` (`string`) and `name` (`string`); returns `string | undefined`.*

- Calls `path.resolve(root)` (as `dir`).
- **For ; ; :**
  - Calls `path.join(dir, "node_modules", ...name.split("/"), "package.json")` (as `candidate`).
  - **If** `fs.existsSync(candidate)`:
    - Tries to returns the result of `fs.realpathSync(candidate)`; if that fails, returns `candidate`.
  - Calls `path.dirname(dir)` (as `parent`).
  - Returns `undefined` if `parent` is `dir`.
  - Updates `dir = parent`.

*Source: [vite.ts:1269–1284](../../../../packages/vibestack/src/vite.ts#L1269-L1284)*

### `resolvableDeps(root, candidates)`

*Takes `root` (`string`) and `candidates` (`readonly string[]`); returns `string[]`.*

- Calls `path.join(root, "package.json")` (as `pkgJsonPath`).
- Calls `createRequire(pkgJsonPath)` (as `req`).
- Calls `readDeclaredDeps(pkgJsonPath)` (as `declared`).
- Sets `hasPkgJson` to `Object.keys(declared).length > 0`.
- Sets `workspaceReqs` to `[]`.
- **For each `[name, version]` in `Object.entries(declared)`:**
  - If `version` is not a string or `version` does not start with `"workspace:"`, skips to the next iteration.
  - Calls `findWorkspacePackageJson(root, name)` (as `wsPkgPath`).
  - If `wsPkgPath` is missing or false, skips to the next iteration.
  - Appends `{ name, req: createRequire(wsPkgPath), deps: readDeclaredDe…` to `workspaceReqs`.
- Sets `found` to `[]`.
- **For each `dep` in `candidates`:**
  - Calls `packageNameOf(dep)` (as `pkgName`).
  - **If** `hasPkgJson` is missing or false or `pkgName in declared`:
    - **Tries the following:**
      - Calls `req.resolve(dep)`.
      - Appends `dep` to `found`.
      - Skips to the next iteration.
      **On failure:** handles it with ``.
  - **If** `UI_NESTED_DEPS` already contains `pkgName`:
    - **For each `ws` in `workspaceReqs`:**
      - If `!(pkgName in ws.deps)`, skips to the next iteration.
      - **Tries the following:**
        - Calls `ws.req.resolve(dep)`.
        - Appends ``${ws.name} > ${dep}`` to `found`.
        - Exits the loop.
        **On failure:**
          - Skips to the next iteration.
- Returns `found`.

*Source: [vite.ts:1286–1324](../../../../packages/vibestack/src/vite.ts#L1286-L1324)*

### `existingWarmupFiles(root, candidates)`

*Takes `root` (`string`) and `candidates` (`readonly string[]`); returns `string[]`.*

Returns the result of `candidates.filter((rel) => fs.existsSync(path.resolve(root, rel)))`.

*Source: [vite.ts:1326–1328](../../../../packages/vibestack/src/vite.ts#L1326-L1328)*

### `mobileHmr(options?)`

Adds mobile WebView and attached-device HMR resilience: - Merges `.local` into `server.allowedHosts` and local/LAN/Capacitor origins into `server.cors` - Patches `<vite-error-overlay>` Shadow DOM styles with safe-area insets - Serves `/@vibestack-hmr-epoch` and checks liveness on phone wake/online without spurious reloads - Pre-includes resolvable core deps in `optimizeDeps.include` and configures `server.warmup`

*Takes optional `options` (`MobileHmrOptions`); returns `Plugin`.*

- Sets `safeAreaOverlay` to `options.safeAreaOverlay ?? true`.
- Sets `wakeReconnect` to `options.wakeReconnect ?? true`.
- Sets `extraHosts` to `options.allowedHosts ?? [".local"]`.
- Calls `crypto.randomUUID()` (as `epoch`).
- Sets `base` to `""`.
- **`config(userConfig)`:**
  - Calls `path.resolve(userConfig.root ?? process.cwd())` (as `root`).
  - Sets `out` to `{}`.
  - Sets `server` to `{}`.
  - **If** `userConfig.server?.allowedHosts` is not `true`:
    - Sets `existing` to `userConfig.server.allowedHosts` when `Array.isArray(userConfig.server?.allowedHosts)`, otherwise `[]`.
    - Calls `extraHosts.filter((host) => !existing.includes(host))` (as `missing`).
    - If `missing` is non-empty, updates `server.allowedHosts = missing`.
  - If `userConfig.server?.cors` is `undefined`, updates `server.cors = { origin: [LOCAL_AND_LAN_ORIGIN, CAPACITOR_ORIGIN] }`.
  - **If** `options.warmup` is not `false`:
    - Sets `warmupCandidates` to `options.warmup ?? existingWarmupFiles(root, DEFAULT_WARMUP_FILES)`.
    - Sets `existingWarmup` to `userConfig.server?.warmup?.clientFiles ?? []`.
    - Calls `warmupCandidates.filter((file) => !existingWarmup.includes(file))` (as `missingWarmup`).
    - If `missingWarmup` is non-empty, updates `server.warmup = { clientFiles: missingWarmup }`.
  - If `Object.keys(server).length` exceeds `0`, updates `out.server = server`.
  - **If** `options.optimizeDeps` is not `false`:
    - Sets `depCandidates` to `options.optimizeDeps ?? resolvableDeps(root, CORE_OPTIMIZE_DEPS)`.
    - Sets `existingInclude` to `userConfig.optimizeDeps?.include ?? []`.
    - Calls `depCandidates.filter((dep) => !existingInclude.includes(dep))` (as `missingInclude`).
    - If `missingInclude` is non-empty, updates `out.optimizeDeps = { include: missingInclude }`.
  - Returns `out`.
- **`configResolved(config)`** — Updates `base = normalizeBasePrefix(config.base || "/")`.
- **`configureServer(server)`:**
  - Returns if `wakeReconnect` is missing or false.
  - Sets `endpoint` to ``${base}${HMR_EPOCH_PATH}``.
  - Calls `server.middlewares.use((req, res, next) => { const reqPath = (req.url ?? "/").split("?"…`.
- **`resolveId(id)`** — Returns `RESOLVED_MOBILE_HMR` if `id` is `VIRTUAL_MOBILE_HMR` or `id` is `${base}${VIRTUAL_MOBILE_HMR}`, then returns `undefined`.
- **`load(id)`** — Returns `undefined` if `id` is not `RESOLVED_MOBILE_HMR`, then returns the result of `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, base)`.
- **`transformIndexHtml()`** — Returns `undefined` if `safeAreaOverlay` is missing or false and `wakeReconnect` is missing or false, then returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_MOBILE_HMR}` }, inject…`.

*Source: [vite.ts:1337–1416](../../../../packages/vibestack/src/vite.ts#L1337-L1416)*

### `previewBuild()`

*Returns `Plugin`.*

- Sets `root` to `undefined`.
- Sets `inputs` to `undefined`.
- **`configResolved(config)`** — If `config.mode` is "production" and `config.build.write` and `config.build.ssr` is missing or false and `config.build.lib` is missing or false and `config.server.proxy` is missing or false and `path.resolve(config…`, updates `root = config.root`.
- **`buildStart()`:**
  - Returns if `root` is missing or false.
  - Tries to updates `inputs = (await import("./explore.ts")).pageInputs(root)`; if that fails, updates `inputs = undefined`.
- **`writeBundle(_, bundle)`:**
  - Returns if `root` is missing or false or `inputs` is missing or false or `!Object.hasOwn(bundle, "index.html")`.
  - Tries to call `(await import("./explore.ts")).recordPreviewBuild(root, inputs)`; if that fails, updates `inputs = undefined`.

*Source: [vite.ts:1418–1439](../../../../packages/vibestack/src/vite.ts#L1418-L1439)*

### `vibestackVite(options?)`

Composable Vibestack Vite dev preset combining `vibelangHmrGuard`, `designTokens`, and `mobileHmr`, with `answerAppDir` so Studio and `pnpm cli device` find the server.

*Takes optional `options` (`VibestackViteOptions`); returns `Plugin[]`.*

- Sets `plugins` to `[answerAppDir(), previewBuild()]`.
- If `options.vibelangHmr` is not `false`, appends `vibelangHmrGuard(options.vibelangHmr)` to `plugins`.
- If `options.tokens` is not `false`, appends `designTokens(options.tokens)` to `plugins`.
- If `options.mobile` is not `false`, appends `mobileHmr(options.mobile)` to `plugins`.
- Returns `plugins`.

*Source: [vite.ts:1445–1451](../../../../packages/vibestack/src/vite.ts#L1445-L1451)*
