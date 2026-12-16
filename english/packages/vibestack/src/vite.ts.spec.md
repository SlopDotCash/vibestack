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

Delegates to `filePath.replaceAll("\\", "/")`.

*Source: [vite.ts:123–125](../../../../packages/vibestack/src/vite.ts#L123-L125)*

### `cleanId(id)`

*Takes `id` (`string`); returns `string`.*

Calls `id.indexOf("?")`, then returns whether the index is below `0 ? id : id.slice(0, idx)`.

*Source: [vite.ts:127–130](../../../../packages/vibestack/src/vite.ts#L127-L130)*

### `canonicalPaths(filePath)`

*Takes `filePath` (`string`); returns `string[]`.*

- Calls `slash(path.resolve(filePath))`.
- Tries the following:
  - Calls `slash(fs.realpathSync(filePath))`.
  - Returns whether the real is `resolved ? [resolved] : [resolved, real]`.
  On failure:
    - Returns `[resolved]`.

*Source: [vite.ts:132–140](../../../../packages/vibestack/src/vite.ts#L132-L140)*

### `isVibeFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

Calls `slash(filePath)`, then returns whether `VIBE_EXT.test(normalized)` or `VIBE_MODULE_OUTPUT.test(normalized)`.

*Source: [vite.ts:142–145](../../../../packages/vibestack/src/vite.ts#L142-L145)*

### `vibeCacheKey(idOrFile)`

*Takes `idOrFile` (`string`); returns `string`.*

Calls `cleanId(idOrFile)`, sets the source to whether the cleaned ends with ".vibex.jsx" and `!fs.existsSync(cleaned)` and `fs.existsSync(cleaned.…`, and delegates to `slash(path.resolve(source))`.

*Source: [vite.ts:147–153](../../../../packages/vibestack/src/vite.ts#L147-L153)*

### `isNativeVibeDecl(filePath, specifier)`

*Takes `filePath` (`string`) and `specifier` (`string`); returns `boolean`.*

- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(filePath, "utf8")`; if that fails, returns false.
- Sets the quoted to ``"${specifier}"``.
- Returns whether the text is `export * from ${quoted};\n` or the text is ``export * from ${quoted};\nexport { def…`.

*Source: [vite.ts:155–166](../../../../packages/vibestack/src/vite.ts#L155-L166)*

### `isGeneratedVibeDecl(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Calls `slash(filePath)`.
- Returns true if `VIBE_DECL_DIR.test(normalized)` or `VIBE_SIDECAR_TMP.test(normalized)`.
- Returns true if the normalized ends with ".d.vibe.ts" or the normalized ends with ".d.vibex.ts".
- When the normalized ends with ".d.ts" and `!/\.d\.[^./\\]+\.ts$/.test(normalized)`:
  - Calls `filePath.slice(0, -".d.ts".length)`.
  - Walks through each ext in `[".vibe", ".vibex"]`:
    - Returns true if `fs.existsSync(stem + ext)` and `isNativeVibeDecl(filePath, `./${path.basename(stem)}${ext}`)`.
- Returns false.

*Source: [vite.ts:168–181](../../../../packages/vibestack/src/vite.ts#L168-L181)*

### `isCompilerCacheFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

Sets the directory to the process's environment vibelang cache directory, then returns whether `Boolean(dir)` and `path.dirname(path.resolve(filePath)) === path.resolve(dir!)` and `/^[A-Za-z0…`.

*Source: [vite.ts:183–186](../../../../packages/vibestack/src/vite.ts#L183-L186)*

### `resolveRelativeImport(fromFile, specifier)`

*Takes `fromFile` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Returns nothing (`undefined`) if the specifier does not start with ".".
- Calls `path.resolve(path.dirname(fromFile), specifier)`.
- Sets the candidates to an empty list.
- When `/\.[cm]?jsx?$/.test(base)`:
  - Calls `base.replace(/\.[cm]?jsx?$/, "")`.
  - Walks through each ext in `[".ts", ".tsx", ".vibe", ".vibex", ".mts", ".cts"]`:
    - Appends `stem + ext` to the candidates.
- Walks through each ext in the resolve exts (`RESOLVE_EXTS`):
  - Appends `base + ext` to the candidates.
- Walks through each index in the index files (`INDEX_FILES`):
  - Appends `path.join(base, index)` to the candidates.
- Walks through each candidate in the candidates:
  - Tries to returns the candidate if `fs.statSync(candidate).isFile()`; if that fails, skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [vite.ts:188–206](../../../../packages/vibestack/src/vite.ts#L188-L206)*

### `extractRelativeSpecifiers(text)`

*Takes `text` (`string`); returns `string[]`.*

- Sets the specs to whether `new Set<string>()`.
- Walks through each re in `[SIDE_EFFECT_IMPORT, FROM_IMPORT, DYNAMIC_IMPORT]`:
  - Updates `re.lastIndex = 0`.
  - Sets the match to nothing (`undefined`).
  - While `(match = re.exec(text)) !== null`:
    - Sets the spec to `match[1]`.
    - If the spec exists and the spec starts with ".", adds the spec to the specs.
- Returns `[...specs]`.

*Source: [vite.ts:220–231](../../../../packages/vibestack/src/vite.ts#L220-L231)*

### `createVibeDepTracker()`

*Returns `{ isTransitiveDep: (vibeFiles: Iterable<string>, targetPaths: ReadonlySet<string>) => boolean; }`.*

- Sets the cache to whether `new Map<string, DepCacheEntry>()`.
- Helper **`directDeps(filePath)`:**
  - Sets the stamp to nothing (`undefined`).
  - Tries the following:
    - Calls `fs.statSync(filePath)`.
    - Updates the stamp to ``${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
    On failure:
      - Removes the file path from the cache.
      - Returns an empty list.
  - Looks up the file path in the cache.
  - Returns the hit's deps if the hit exists and the hit's stamp is the stamp.
  - Sets the text to nothing (`undefined`).
  - Tries to updates the text to `fs.readFileSync(filePath, "utf8")`; if that fails, returns an empty list.
  - Sets the deps to an empty list.
  - Walks through each spec in `extractRelativeSpecifiers(text)`:
    - Calls `resolveRelativeImport(filePath, spec)`.
    - If the resolved exists, appends `{ file: resolved, paths: canonicalPaths(resolved) }` to the deps.
  - If the cache's size is at least the dep cache limit (`DEP_CACHE_LIMIT`), calls `cache.clear()`.
  - Saves the file path in the cache.
  - Returns the deps.
- Helper **`isTransitiveDep(vibeFiles, targetPaths)`:**
  - Sets the visited to whether `new Set<string>()`.
  - Sets the queue to an empty list.
  - Walks through each file in the vibe files:
    - Appends the file to the queue.
  - While the queue is non-empty:
    - Calls `queue.pop()`.
    - Walks through each dep in `directDeps(current)`:
      - Walks through each p in its paths:
        - Returns true if the target paths already contains the p.
      - Sets the key to `dep.paths[0]`.
      - When the visited does not contain the key:
        - Adds the key to the visited.
        - Appends its file to the queue.
  - Returns false.
- Returns `{ isTransitiveDep }`.

*Source: [vite.ts:233–284](../../../../packages/vibestack/src/vite.ts#L233-L284)*

### `hasVibeImporter(modules)`

*Takes `modules` (`readonly AnyModuleNode[]`); returns `boolean`.*

- Sets the visited to whether `new Set<AnyModuleNode>()`.
- Sets the stack to `[...modules]`.
- While the stack is non-empty:
  - Calls `stack.pop()`.
  - When `!(visited.has(mod))`:
    - Adds the mod to the visited.
    - Walks through each importer in the mod's importers:
      - Returns true if `importer.file` and `isVibeFile(importer.file)`.
      - Appends the importer to the stack.
- Returns false.

*Source: [vite.ts:286–299](../../../../packages/vibestack/src/vite.ts#L286-L299)*

### `loadedVibeFiles(graph)`

*Takes `graph` (`{ idToModuleMap: Map<string, AnyModuleNode> } | undefined`); returns `string[]`.*

- Returns an empty list if the graph is missing.
- Sets the files to whether `new Set<string>()`.
- Walks through each mod in `graph.idToModuleMap.values()`:
  - If `mod.file` and `isVibeFile(mod.file)`, adds its file to the files.
- Returns `[...files]`.

*Source: [vite.ts:301–308](../../../../packages/vibestack/src/vite.ts#L301-L308)*

### `extractHook(hook)`

*Takes `hook` (`Fn | { handler: Fn } | undefined`); returns `Fn | undefined`.*

Returns nothing (`undefined`) when the hook is missing, otherwise returns whether `typeof hook` is `"function" ? hook : hook.handler`.

*Source: [vite.ts:310–313](../../../../packages/vibestack/src/vite.ts#L310-L313)*

### `replaceHook(target, key, wrapped)`

*Takes `target` (`Record<string, unknown>`), `key` (`string`), and `wrapped` (`Fn`).*

- Sets the existing to the entry for the key in target.
- When the existing is an object and the existing is set and `"handler" in existing`:
  - Updates `(existing as { handler: Fn }).handler = wrapped`.
- Otherwise:
  - Updates `target[key] = wrapped`.

*Source: [vite.ts:315–326](../../../../packages/vibestack/src/vite.ts#L315-L326)*

### `runWithVibeErrorSpy(channel, work, onError)`

*Takes `channel` (`{ send?: (payload: unknown) => void } | undefined`), `work` (`() => Promise<T>`), and `onError` (`() => void`); asynchronously returns `Promise<{ result: T; sentVibeError: boolean; }>`.*

- Sets the sent vibe error to false.
- Sets the listeners to nothing (`undefined`).
- Sets the on send to nothing (`undefined`).
- When the channel exists and the channel's send is a function:
  - Updates the listeners to `channelListeners.get(channel)`.
  - When the listeners is missing:
    - Updates the listeners to `new Set()`.
    - Saves the channel in the channel listeners.
    - Sets the raw send to the channel's send.
    - Sets the active to the listeners.
    - Updates `channel.send = function spiedSend(this: unknown, payload: unknown) { for (…`.
  - Updates the on send to `(payload: unknown) => { if ( typeof payload === "object" &&…`.
  - Adds the on send to the listeners.
- Tries the following:
  - Awaits `work()`.
  - Returns `result` and `sentVibeError`.
  If `error (error)` occurs:
    - Calls `onError()`.
    - Throws `error`.
  Always afterwards: if the listeners exists and the on send exists, removes the on send from the listeners.

*Source: [vite.ts:332–373](../../../../packages/vibestack/src/vite.ts#L332-L373)*

### `hasCustomVibeQuery(id)`

*Takes `id` (`string`); returns `boolean`.*

- Calls `id.indexOf("?")`.
- Returns false if the query index is below 0.
- Calls `id.slice(queryIndex + 1)`.
- Returns false if the raw query is missing.
- Walks through each part in `rawQuery.split("&")`:
  - When the part exists:
    - Calls `part.indexOf("=")`.
    - Sets the key to `part.slice(0, eq)` when the eq is at least 0, otherwise the part.
    - Returns true if the allowed vibe query parameters (`ALLOWED_VIBE_QUERY_PARAMS`) does not contain the key.
- Returns false.

*Source: [vite.ts:382–394](../../../../packages/vibestack/src/vite.ts#L382-L394)*

### `cloneVibeLoadResult(result)`

*Takes `result` (`VibeLoadResult`); returns `VibeLoadResult`.*

Returns the result if the result is a string or the result is missing, sets the map to `{ ...result.map }` when `result.map` and the result's map is an object, otherwise the result's map, and returns whether `{ ...result, ...(map` is not `undefined ? { map } : {}) }`.

*Source: [vite.ts:396–400](../../../../packages/vibestack/src/vite.ts#L396-L400)*

### `vibelangHmrGuard(options?)`

Guards `vibelang-vite` during `vite` dev so edits to unrelated `.tsx`/`.ts` files (or to `.ts` files whose `.vibe` dependents compile to identical JavaScript) do not trigger redundant VibeLang project compiles or unnecessary full reloads; unchanged `.vibe` outputs fall through to React Fast Refresh.

*Takes optional `options` (`VibelangHmrGuardOptions`); returns `Plugin`.*

- Sets the enabled to `options.enabled ?? true`.
- Calls `createVibeDepTracker()`.
- Sets the environment states to whether `new Map<string, EnvVibeState>()`.
- Sets the get environment state to `(name?: string): EnvVibeState => { const key = name ?? "client"; let state = envSta…`.
- Sets the any environment failed to `() => { for (const state of envStates.values()) if (state.lastVibeFailed) return tr…`.
- Sets the bump all envs to `() => { for (const state of envStates.values()) { state.compileRev++; state.prefetc…`.
- Sets the last graph to nothing (`undefined`).
- Helper **`isRelevantToVibe(file, modules, graph, failed)`:**
  - Calls `slash(file)`.
  - Returns false if `NON_VIBE_FILE.test(normalized)` or `IGNORED_JSON.test(normalized)`.
  - Returns true if the failed exists.
  - Returns true if `isVibeFile(normalized)` or `CONFIG_JSON.test(normalized)`.
  - Returns false if `!WATCHED_SCRIPT.test(normalized)` and the normalized does not end with ".json".
  - Returns true if the modules is non-empty and `hasVibeImporter(modules)`.
  - Calls `loadedVibeFiles(graph)`.
  - Returns false if the vibes is empty.
  - Sets the target paths to `new Set(canonicalPaths(file))`.
  - Delegates to `depTracker.isTransitiveDep(vibes, targetPaths)`.
- **`configureServer(server)`** — Updates the last graph to `server.environments?.client?.moduleGraph ?? server.moduleGr…`.
- **`configResolved(config)`:**
  - Returns if the enabled is missing.
  - Finds the entry in the config's plugins whose name matches "vibelang".
  - Returns if the vibe plugin is missing or the wrapped vibelang plugins already contains the vibe plugin.
  - Adds the vibe plugin to the wrapped vibelang plugins.
  - Sets the mutable to the vibe plugin.
  - Calls `extractHook<(this: unknown, id: string) => Promise<VibeLoadResult>>(vibePlugin.load as …`.
  - Calls `extractHook< (this: { environment?: { moduleGraph: { idToModuleMap: Map<string, AnyModu…`.
  - Calls `extractHook< (this: unknown, ctx: HmrContext) => Promise<ModuleNode[] | void> >(vibePlu…`.
  - Calls `extractHook<(this: unknown, id: string, change: { event: string }) => void>( vibePlugin…`.
  - If the orig load exists, calls `replaceHook(mutable, "load", async function wrappedLoad( this: { addWatchFile?: (file: …`.
  - If the orig watch change exists, calls `replaceHook(mutable, "watchChange", function wrappedWatchChange(this: unknown, id: stri…`.
  - Helper **`probeVibeLoad(env, modId, modKey, rev, pluginCtx)`:**
    - Calls `hasCustomVibeQuery(modId)`.
    - When the custom query is missing:
      - Calls `env.prefetchedLoad.get(modKey)`.
      - Returns whether `typeof existing.result` is `"string" ? existing.result : existing.result?.code` if the existing exists and the existing's rev is the rev.
    - Sets the watch files to an empty list.
    - Sets the base ctx to the plugin ctx when the plugin ctx exists and the plugin ctx is an object, otherwise the object's prototype.
    - Calls `Object.assign(Object.create(baseCtx), { addWatchFile(file: string) { watchFiles.push(fi…`.
    - Awaits `origLoad!.call(probeCtx, modId)`.
    - Sets the next code to the next when the next is a string, otherwise `next?.code`.
    - If the custom query is missing and the next code is a string and the rev is the environment's compile rev, saves the mod key in the environment's prefetched load.
    - Returns the next code.
  - Helper **`filterUnchangedVibeOutputs(env, file, contextModules, returned, sentVibeError, rev, pluginCtx)`:**
    - Returns nothing (`undefined`) if the returned is missing.
    - When the returned is empty:
      - If the sent vibe error exists and the rev is the environment's compile rev, updates `env.lastVibeFailed = true`.
      - Returns the returned.
    - If the rev is the environment's compile rev, updates `env.lastVibeFailed = false`.
    - Returns the returned if the orig load is missing.
    - Sets the edited canonical to `new Set(canonicalPaths(file))`.
    - Calls `isVibeFile(file)`.
    - Sets the kept to an empty list.
    - Sets the changed vibe count to 0.
    - Walks through each mod in the returned:
      - When its file is missing or `!isVibeFile(mod.file)`:
        - Appends the mod to the kept.
        - Skips to the next iteration.
      - Sets the mod ID to `mod.id ?? mod.file`.
      - Calls `vibeCacheKey(modId)`.
      - Sets the is edited to whether the edited is vibe exists and `(editedCanonical.has(modKey) || editedCanonical.has(slash(path.reso…`.
      - Sets the previous to nothing (`undefined`) when the is edited exists, otherwise `env.compiledCode.get(modKey)`.
      - When the is edited is missing and the previous is missing:
        - Appends the mod to the kept.
        - Increments the changed vibe count.
        - Skips to the next iteration.
      - Tries the following:
        - Awaits `probeVibeLoad(env, modId, modKey, rev, pluginCtx)`.
        - When the is edited is missing and the next code is a string and the next code is the previous:
          - If the rev is the environment's compile rev, removes the mod key from the environment's prefetched load.
          - Skips to the next iteration.
        - If the next code is a string and the rev is the environment's compile rev, saves the mod key in the environment's compiled code.
        On failure:
          - If the rev is the environment's compile rev, updates `env.lastVibeFailed = true`.
      - Appends the mod to the kept.
      - Increments the changed vibe count.
    - Returns whether the context modules' length exceeds `0 ? undefined : kept` when the edited is vibe is missing and the changed vibe count is 0, otherwise returns the kept.
  - Helper **`runGuardedHotUpdate(envName, file, contextModules, graph, channel, pluginCtx, invokeOrig)`:**
    - Returns an empty list if `isCompilerCacheFile(file)` or `isGeneratedVibeDecl(file)`.
    - Returns an empty list if the environment name is not "client" and the context modules is empty.
    - If the graph exists, updates the last graph to the graph.
    - Calls `getEnvState(envName)`.
    - Returns nothing (`undefined`) if `!isRelevantToVibe(file, contextModules, graph ?? lastGraph, env.lastVibeFailed)`.
    - Sets the rev to `++env.compileRev`.
    - Calls `env.prefetchedLoad.clear()`.
    - Awaits `runWithVibeErrorSpy(channel, invokeOrig, () => { if (rev === env.compileRev) env.lastVi…`.
    - Delegates to `filterUnchangedVibeOutputs(env, file, contextModules, result, sentVibeError, rev, plugi…`.
  - If the orig hot update exists, calls `replaceHook(mutable, "hotUpdate", async function wrappedHotUpdate( this: { environment?…`.
  - If the orig handle hot update exists, calls `replaceHook(mutable, "handleHotUpdate", async function wrappedHandleHotUpdate(this: unk…`.

*Source: [vite.ts:414–656](../../../../packages/vibestack/src/vite.ts#L414-L656)*

### `discoverTokensFile(root, configured?)`

*Takes `root` (`string`) and optional `configured` (`string`); returns `string | undefined`.*

- When the configured exists:
  - Calls `path.resolve(root, configured)`.
  - When `fs.existsSync(resolved)` and `fs.statSync(resolved).isDirectory()`:
    - Calls `path.join(resolved, "tokens.json")`.
    - Returns `fs.existsSync(nested) ? nested : undefined`.
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
- Calls `path.resolve(root)`.
- For let depth = 0; depth < 4; depth++:
  - Walks through each candidate in `[ path.join(dir, "tokens.json"), path.join(dir, "packages",…`:
    - Returns the candidate if `fs.existsSync(candidate)`.
  - Calls `path.dirname(dir)`.
  - If the parent is the directory, exits the loop.
  - Updates the directory to the parent.
- Returns nothing (`undefined`).

*Source: [vite.ts:658–680](../../../../packages/vibestack/src/vite.ts#L658-L680)*

### `readTextOrUndefined(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Tries to delegates to `fs.readFileSync(file, "utf8")`; if that fails, returns nothing (`undefined`).

*Source: [vite.ts:682–688](../../../../packages/vibestack/src/vite.ts#L682-L688)*

### `writeFileAtomicIfChanged(file, text, shouldCommit, beforeRename?)`

*Takes `file` (`string`), `text` (`string`), `shouldCommit` (`() => boolean`), and optional `beforeRename` (`() => void`).*

- Returns if `!shouldCommit()`.
- Awaits `fsp.readFile(file, "utf8").catch(() => undefined)`.
- Returns if the existing is the text.
- Awaits `fsp.mkdir(path.dirname(file), { recursive: true })`.
- Sets the temporary to ``${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp``.
- Tries the following:
  - Writes the content (text) to the fsp.
  - When `!shouldCommit()`:
    - Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
    - Returns.
  - Calls `beforeRename?.()`.
  - Awaits `fsp.rename(tmp, file)`.
  If `error (error)` occurs:
    - Awaits `fsp.rm(tmp, { force: true }).catch(() => undefined)`.
    - Throws `error`.

*Source: [vite.ts:690–708](../../../../packages/vibestack/src/vite.ts#L690-L708)*

### `designTokensClientSource(initialCss)`

*Takes `initialCss` (`string`); returns `string`.*

Delegates to `[ `const INITIAL_TOKENS_CSS = ${JSON.stringify(initialCss)};`, `let pendingObserver = n…`.

*Source: [vite.ts:710–756](../../../../packages/vibestack/src/vite.ts#L710-L756)*

### `invalidateGeneratedCss(server, targetFiles, broadcast?)`

*Takes `server` (`ViteDevServer`), `targetFiles` (`ReadonlySet<string>`), and optional `broadcast` (`boolean`).*

- Sets the graph to `server.environments?.client?.moduleGraph ?? server.moduleGraph`.
- Calls `Date.now()`.
- Sets the to update to whether `new Set<AnyModuleNode>()`.
- Sets the visit css importers to `(mod: AnyModuleNode) => { if (toUpdate.has(mod)) return; toUpdate.add(mod); for (co…`.
- Walks through each target in the target files:
  - Calls `graph.getModulesByFile(target)`.
  - When the mods exists:
    - Walks through each mod in the mods:
      - Calls `visitCssImporters(mod)`.
- When the to update's size is 0:
  - Walks through each mod in `graph.idToModuleMap.values()`:
    - If `mod.file` and `/\.css$/i.test(mod.file)` and `!slash(mod.file).includes("/node_modules/")`, calls `visitCssImporters(mod)`.
- Walks through each mod in the to update:
  - When `server.environments?.client?.moduleGraph`:
    - Calls `server.environments.client.moduleGraph.invalidateModule(mod as EnvironmentModuleNode, u…`.
  - Otherwise:
    - Calls `server.moduleGraph.invalidateModule(mod as ModuleNode, undefined, now, true)`.
- Returns if the broadcast is missing.
- Calls `[...toUpdate] .filter((mod) => { if (!mod.url || !/\.css(?:\?|$)/i.test(mod.url) || mod…`.
- When the updates is non-empty:
  - Sets the channel to `server.environments?.client?.hot ?? server.ws`.
  - Calls `channel.send({ type: "update", updates })`.

*Source: [vite.ts:758–807](../../../../packages/vibestack/src/vite.ts#L758-L807)*

### `watchTokensPath(file, onTrigger)`

*Takes `file` (`string`) and `onTrigger` (`() => void`); returns `() => void`.*

- Calls `path.dirname(file)`.
- Calls `path.basename(file)`.
- Sets the directory watcher to nothing (`undefined`).
- Sets the file watcher to nothing (`undefined`).
- Sets the retry timer to nothing (`undefined`).
- Sets the closed to false.
- Sets the schedule reattach to `(attempt = 0) => { if (closed || attempt > 4) return; if (retryTimer) clearTimeout(…`.
- Sets the attach file to `(attempt = 0) => { if (closed) return; fileWatcher?.close(); fileWatcher = undefine…`.
- Tries the following:
  - Updates the directory watcher to `fs.watch(dir, { persistent: false }, (_eventType, filename)…`.
  - Calls `dirWatcher.on("error", () => { dirWatcher?.close(); dirWatcher = undefined; })`.
  On failure:
    - Updates the directory watcher to nothing (`undefined`).
- Calls `attachFile(0)`.
- Updates the closed to true.
- When the retry timer exists:
  - Calls `clearTimeout(retryTimer)`.
  - Updates the retry timer to nothing (`undefined`).
- Closes the directory watcher.
- Updates the directory watcher to nothing (`undefined`).
- Closes the file watcher.
- Updates the file watcher to nothing (`undefined`).

*Source: [vite.ts:809–880](../../../../packages/vibestack/src/vite.ts#L809-L880)*

### `designTokens(options?)`

Watches `tokens.json` during `vite` dev and regenerates `generated/{tokens,theme}.css` via two-tier HMR: value-only edits swap `<style data-vibestack-tokens>` in milliseconds without rebuilding Tailwind, while structural edits trigger a targeted `js-update`/`css-update`.

*Takes optional `options` (`DesignTokensOptions`); returns `Plugin`.*

- Calls `process.cwd()`.
- Sets the base to "".
- Sets the tokens file to nothing (`undefined`).
- Sets the tokens directory to nothing (`undefined`).
- Sets the generated tokens file to nothing (`undefined`).
- Sets the generated theme file to nothing (`undefined`).
- Sets the tokens canonical to whether `new Set<string>()`.
- Sets the generated tokens canonical to whether `new Set<string>()`.
- Sets the generated theme canonical to whether `new Set<string>()`.
- Sets the generated css canonical to whether `new Set<string>()`.
- Sets the error shown to false.
- Sets the last error stamp to nothing (`undefined`).
- Sets the last built content to nothing (`undefined`).
- Sets the last built stamp to nothing (`undefined`).
- Sets the last theme css to nothing (`undefined`).
- Sets the last tokens css to nothing (`undefined`).
- Sets the fast path css to "".
- Sets the generated writes to whether `new Map<string, string>()`.
- Sets the persist gen to 0.
- Calls `Promise.resolve()`.
- Sets the enoent retry to nothing (`undefined`).
- Sets the detach watcher to nothing (`undefined`).
- Helper **`resolveTokens(baseRoot)`:**
  - Updates the root to the base root.
  - Calls `generatedWrites.clear()`.
  - Updates the tokens file to `discoverTokensFile(root, options.tokens)`.
  - When the tokens file is missing:
    - Updates the tokens directory to nothing (`undefined`).
    - Updates the generated tokens file to nothing (`undefined`).
    - Updates the generated theme file to nothing (`undefined`).
    - Updates the tokens canonical to `new Set()`.
    - Updates the generated tokens canonical to `new Set()`.
    - Updates the generated theme canonical to `new Set()`.
    - Updates the generated css canonical to `new Set()`.
    - Returns.
  - Updates the tokens directory to `path.dirname(tokensFile)`.
  - Calls `path.join(tokensDir, "generated")`.
  - Updates the generated tokens file to `path.join(generatedDir, "tokens.css")`.
  - Updates the generated theme file to `path.join(generatedDir, "theme.css")`.
  - Updates the tokens canonical to `new Set(canonicalPaths(tokensFile))`.
  - Updates the generated tokens canonical to `new Set(canonicalPaths(generatedTokensFile))`.
  - Updates the generated theme canonical to `new Set(canonicalPaths(generatedThemeFile))`.
  - Updates the generated css canonical to `new Set([...generatedTokensCanonical, ...generatedThemeCano…`.
  - If the last theme css is missing, updates the last theme css to `readTextOrUndefined(generatedThemeFile)`.
  - If the last tokens css is missing, updates the last tokens css to `readTextOrUndefined(generatedTokensFile)`.
- Helper **`invalidateVirtualTokensModule(server)`:**
  - Sets the environment graph to `server.environments?.client?.moduleGraph`.
  - When the environment graph exists:
    - Calls `envGraph.getModuleById(RESOLVED_TOKENS_HMR)`.
    - If the mod exists, calls `envGraph.invalidateModule(mod, undefined, Date.now(), true)`.
    - Returns.
  - Calls `server.moduleGraph.getModuleById(RESOLVED_TOKENS_HMR)`.
  - If the mod exists, calls `server.moduleGraph.invalidateModule(mod, undefined, Date.now(), true)`.
- Helper **`persistFastPath(server, dir, tokensCssText, tokens, gen)`:**
  - Calls `path.join(dir, "generated", "tokens.css")`.
  - Calls `path.join(dir, "design.md")`.
  - Sets the still current to `() => gen === persistGen`.
  - Updates the persist queue to `persistQueue.then(async () => { if (!stillCurrent()) return…`.
- Helper **`rebuildTokens(server, allowTransientRetry)`:**
  - Returns false if the tokens file is missing or the tokens directory is missing.
  - Sets the current stamp to nothing (`undefined`).
  - Tries the following:
    - Calls `fs.statSync(tokensFile)`.
    - Sets the stamp to ``${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
    - Updates the current stamp to the stamp.
    - Returns false if the stamp is the last built stamp.
    - Calls `fs.readFileSync(tokensFile, "utf8")`.
    - Updates the last built stamp to the stamp.
    - Returns false if the text is the last built content and the error shown is missing.
    - Calls `parseTokens(JSON.parse(text))`.
    - Calls `tokensCss(tokens)`.
    - Calls `themeCss(tokens)`.
    - Sets the channel to `server.environments?.client?.hot ?? server.ws`.
    - Sets the gen to `++persistGen`.
    - Updates the last error stamp to nothing (`undefined`).
    - When the error shown is missing and the last theme css is present and the next theme css is the last theme css:
      - Updates the last built content to the text.
      - When the next tokens css is not the last tokens css:
        - Updates the last tokens css to the next tokens css.
        - Updates the fast path css to the next tokens css.
        - Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: nextTokensCss } …`.
        - Calls `invalidateVirtualTokensModule(server)`.
      - Calls `persistFastPath(server, tokensDir, nextTokensCss, tokens, gen)`.
      - Returns true.
    - Updates the error shown to false.
    - Updates the fast path css to "".
    - Calls `buildTokenProject(tokensDir, tokens)`.
    - If the generated tokens file exists and `written.includes(generatedTokensFile)`, saves the generated tokens file in the generated writes.
    - If the generated theme file exists and `written.includes(generatedThemeFile)`, saves the generated theme file in the generated writes.
    - Updates the last built content to the text.
    - Updates the last theme css to the next theme css.
    - Updates the last tokens css to the next tokens css.
    - Calls `invalidateVirtualTokensModule(server)`.
    - Calls `channel.send({ type: "custom", event: "vibestack:tokens", data: { css: "" } })`.
    - Calls `invalidateGeneratedCss(server, generatedCssCanonical)`.
    - Returns true.
    If `error (error)` occurs:
      - Sets the code to `(error as NodeJS.ErrnoException | undefined)?.code`.
      - When the code is "ENOENT" and the allow transient retry exists:
        - If the enoent retry exists, calls `clearTimeout(enoentRetry)`.
        - Updates the enoent retry to `setTimeout(() => { enoentRetry = undefined; if (tokensFile …`.
        - Calls `enoentRetry.unref?.()`.
        - Returns false.
      - Updates the error shown to true.
      - Updates the last built content to nothing (`undefined`).
      - Updates the last built stamp to nothing (`undefined`).
      - Returns false if the current stamp is set and the current stamp is the last error stamp.
      - Updates the last error stamp to the current stamp.
      - Sets the message to the error's message when `error instanceof Error`, otherwise `String(error)`.
      - Calls `server.config.logger.error(`[vibestack:design-tokens] ${message}`)`.
      - Sets the channel to `server.environments?.client?.hot ?? server.ws`.
      - Calls `channel.send({ type: "error", err: { message: `Design tokens error: ${message}`, stack:…`.
      - Returns false.
- **`configResolved(config)`** — Updates the base to whether `normalizeBasePrefix(config.base || "/")`, then calls `resolveTokens(config.root)`.
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates the detach watcher to nothing (`undefined`).
  - Calls `resolveTokens(server.config.root)`.
  - Returns if the tokens file is missing.
  - Calls `server.watcher.add(tokensFile)`.
  - Sets the on change to `(file: string) => { if (canonicalPaths(file).some((p) => tokensCanonical.has(p))) r…`.
  - Calls `server.watcher.on("change", onChange)`.
  - Calls `server.watcher.on("add", onChange)`.
  - Calls `watchTokensPath(tokensFile, () => rebuildTokens(server))`.
  - Updates the detach watcher to `() => { if (enoentRetry) { clearTimeout(enoentRetry); enoen…`.
  - Calls `server.httpServer?.once("close", () => { detachWatcher?.(); detachWatcher = undefined; …`.
- **`closeWatcher()`** — Calls `detachWatcher?.()`, then updates the detach watcher to nothing (`undefined`).
- **`resolveId(id)`** — Returns the resolved tokens hmr (`RESOLVED_TOKENS_HMR`) when the tokens file exists and the ID is the virtual tokens hmr (`VIRTUAL_TOKENS_HMR`) or the ID is `${base}${VIRTUAL_TOKENS_HMR}`, otherwise returns nothing (`undefined`).
- **`load(id)`** — Returns nothing (`undefined`) if the ID is not the resolved tokens hmr (`RESOLVED_TOKENS_HMR`), then delegates to `designTokensClientSource(fastPathCss)`.
- **`transformIndexHtml()`** — Returns nothing (`undefined`) when the tokens file is missing, otherwise returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_TOKENS_HMR}` }, inject…`.
- **`hotUpdate(context)`:**
  - Returns nothing (`undefined`) if the tokens file is missing.
  - Calls `canonicalPaths(context.file)`.
  - When `paths.some((p) => tokensCanonical.has(p))`:
    - Returns nothing (`undefined`) if `this?.environment` and the this's environment name is not "client".
    - Calls `rebuildTokens(context.server)`.
    - Returns whether the context's modules length is `0 ? [] : undefined`.
  - Sets the file to the generated tokens file when `paths.some((p) => generatedTokensCanonical.has(p))`, otherwise `paths.so…`.
  - Returns nothing (`undefined`) if the file is missing.
  - Looks up the file in the generated writes.
  - Returns nothing (`undefined`) if the expected is missing.
  - Returns an empty list if `readTextOrUndefined(file)` is the expected.
  - Removes the file from the generated writes.
  - Returns nothing (`undefined`).

*Source: [vite.ts:887–1124](../../../../packages/vibestack/src/vite.ts#L887-L1124)*

### `normalizeBasePrefix(rawBase)`

*Takes `rawBase` (`string`); returns `string`.*

Returns "" if the raw base is missing or the raw base is "/" or the raw base starts with ".", then delegates to `rawBase.replace(/\/$/, "")`.

*Source: [vite.ts:1126–1129](../../../../packages/vibestack/src/vite.ts#L1126-L1129)*

### `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, basePrefix)`

*Takes `epoch` (`string`), `safeAreaOverlay` (`boolean`), `wakeReconnect` (`boolean`), and `basePrefix` (`string`); returns `string`.*

- Sets the epoch URL to ``${basePrefix}${HMR_EPOCH_PATH}``.
- Sets the lines to an empty list.
- If the safe area overlay exists, appends ``const OVERLAY_CSS = \`.backdrop { padding: max(env(safe-ar…` to the lines.
- If the wake reconnect exists, appends ``const INITIAL_EPOCH = ${JSON.stringify(epoch)};`` to the lines.
- If the safe area overlay exists or the wake reconnect exists, appends ``if (import.meta.hot) {`` to the lines.
- Returns ``${lines.join("\n")}\n``.

*Source: [vite.ts:1131–1248](../../../../packages/vibestack/src/vite.ts#L1131-L1248)*

### `packageNameOf(spec)`

*Takes `spec` (`string`); returns `string`.*

Calls `spec.split("/")`, then returns `spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]`.

*Source: [vite.ts:1252–1255](../../../../packages/vibestack/src/vite.ts#L1252-L1255)*

### `readDeclaredDeps(pkgJsonPath)`

*Takes `pkgJsonPath` (`string`); returns `Record<string, string>`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"))`.
  - Returns `{ ...raw.dependencies, ...raw.devDependencies }`.
  On failure:
    - Returns an empty object.

*Source: [vite.ts:1257–1267](../../../../packages/vibestack/src/vite.ts#L1257-L1267)*

### `findWorkspacePackageJson(root, name)`

*Takes `root` (`string`) and `name` (`string`); returns `string | undefined`.*

- Calls `path.resolve(root)`.
- For ; ; :
  - Calls `path.join(dir, "node_modules", ...name.split("/"), "package.json")`.
  - When `fs.existsSync(candidate)`:
    - Tries to delegates to `fs.realpathSync(candidate)`; if that fails, returns the candidate.
  - Calls `path.dirname(dir)`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [vite.ts:1269–1284](../../../../packages/vibestack/src/vite.ts#L1269-L1284)*

### `resolvableDeps(root, candidates)`

*Takes `root` (`string`) and `candidates` (`readonly string[]`); returns `string[]`.*

- Calls `path.join(root, "package.json")`.
- Calls `createRequire(pkgJsonPath)`.
- Calls `readDeclaredDeps(pkgJsonPath)`.
- Sets the has package JSON to whether `Object.keys(declared).length` exceeds 0.
- Sets the workspace reqs to an empty list.
- For each `[name, version]` in `Object.entries(declared)`:
  - When `!(typeof version !== "string" || !version.startsWith("workspace:"))`:
    - Calls `findWorkspacePackageJson(root, name)`.
    - If the ws package path exists, appends `{ name, req: createRequire(wsPkgPath), deps: readDeclaredDe…` to the workspace reqs.
- Sets the found to an empty list.
- Walks through each dep in the candidates:
  - Calls `packageNameOf(dep)`.
  - When the has package JSON is missing or `pkgName in declared`:
    - Tries the following:
      - Calls `req.resolve(dep)`.
      - Appends the dep to the found.
      - Skips to the next iteration.
      On failure: handles it with ``.
  - When the UI nested deps (`UI_NESTED_DEPS`) already contains the package name:
    - Walks through each ws in the workspace reqs:
      - When `pkgName in ws.deps`:
        - Tries the following:
          - Calls `ws.req.resolve(dep)`.
          - Appends whether ``${ws.name}` exceeds `${dep}`` to the found.
          - Exits the loop.
          On failure:
            - Skips to the next iteration.
- Returns the found.

*Source: [vite.ts:1286–1324](../../../../packages/vibestack/src/vite.ts#L1286-L1324)*

### `existingWarmupFiles(root, candidates)`

*Takes `root` (`string`) and `candidates` (`readonly string[]`); returns `string[]`.*

Delegates to `candidates.filter((rel) => fs.existsSync(path.resolve(root, rel)))`.

*Source: [vite.ts:1326–1328](../../../../packages/vibestack/src/vite.ts#L1326-L1328)*

### `mobileHmr(options?)`

Adds mobile WebView and attached-device HMR resilience: - Merges `.local` into `server.allowedHosts` and local/LAN/Capacitor origins into `server.cors` - Patches `<vite-error-overlay>` Shadow DOM styles with safe-area insets - Serves `/@vibestack-hmr-epoch` and checks liveness on phone wake/online without spurious reloads - Pre-includes resolvable core deps in `optimizeDeps.include` and configures `server.warmup`

*Takes optional `options` (`MobileHmrOptions`); returns `Plugin`.*

- Sets the safe area overlay to `options.safeAreaOverlay ?? true`.
- Sets the wake reconnect to `options.wakeReconnect ?? true`.
- Sets the extra hosts to `options.allowedHosts ?? [".local"]`.
- Calls `crypto.randomUUID()`.
- Sets the base to "".
- **`config(userConfig)`:**
  - Calls `path.resolve(userConfig.root ?? process.cwd())`.
  - Sets the out to an empty object.
  - Sets the server to an empty object.
  - When the user config's server allowed hosts is not true:
    - Sets the existing to the user config's server allowed hosts when `Array.isArray(userConfig.server?.allowedHosts)`, otherwise an empty list.
    - Calls `extraHosts.filter((host) => !existing.includes(host))`.
    - If the missing is non-empty, updates `server.allowedHosts = missing`.
  - If the user config's server cors is undefined, updates `server.cors = { origin: [LOCAL_AND_LAN_ORIGIN, CAPACITOR_ORIGIN] }`.
  - When the options' warmup is not false:
    - Sets the warmup candidates to `options.warmup ?? existingWarmupFiles(root, DEFAULT_WARMUP_FILES)`.
    - Sets the existing warmup to `userConfig.server?.warmup?.clientFiles ?? []`.
    - Calls `warmupCandidates.filter((file) => !existingWarmup.includes(file))`.
    - If the missing warmup is non-empty, updates `server.warmup = { clientFiles: missingWarmup }`.
  - If `Object.keys(server).length` exceeds 0, updates `out.server = server`.
  - When the options' optimize deps is not false:
    - Sets the dep candidates to `options.optimizeDeps ?? resolvableDeps(root, CORE_OPTIMIZE_DEPS)`.
    - Sets the existing include to `userConfig.optimizeDeps?.include ?? []`.
    - Calls `depCandidates.filter((dep) => !existingInclude.includes(dep))`.
    - If the missing include is non-empty, updates `out.optimizeDeps = { include: missingInclude }`.
  - Returns the out.
- **`configResolved(config)`** — Updates the base to whether `normalizeBasePrefix(config.base || "/")`.
- **`configureServer(server)`:**
  - Returns if the wake reconnect is missing.
  - Sets the endpoint to ``${base}${HMR_EPOCH_PATH}``.
  - Calls `server.middlewares.use((req, res, next) => { const reqPath = (req.url ?? "/").split("?"…`.
- **`resolveId(id)`** — Returns the resolved mobile hmr (`RESOLVED_MOBILE_HMR`) when the ID is the virtual mobile hmr (`VIRTUAL_MOBILE_HMR`) or the ID is `${base}${VIRTUAL_MOBILE_HMR}`, otherwise returns nothing (`undefined`).
- **`load(id)`** — Returns nothing (`undefined`) if the ID is not the resolved mobile hmr (`RESOLVED_MOBILE_HMR`), then delegates to `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, base)`.
- **`transformIndexHtml()`** — Returns nothing (`undefined`) when the safe area overlay is missing and the wake reconnect is missing, otherwise returns `[ { tag: "script", attrs: { type: "module", src: `${base}${VIRTUAL_MOBILE_HMR}` }, inject…`.

*Source: [vite.ts:1337–1416](../../../../packages/vibestack/src/vite.ts#L1337-L1416)*

### `previewBuild()`

*Returns `Plugin`.*

- Sets the root to nothing (`undefined`).
- Sets the inputs to nothing (`undefined`).
- **`configResolved(config)`** — If the config's mode is "production" and `config.build.write` and the config's build ssr is missing and the config's build lib is missing and the config's server proxy is missing and `path.resolve(config…`, updates the root to the config's root.
- **`buildStart()`:**
  - Returns if the root is missing.
  - Tries to updates the inputs to `(await import("./explore.ts")).pageInputs(root)`; if that fails, updates the inputs to nothing (`undefined`).
- **`writeBundle(_, bundle)`:**
  - Returns if the root is missing or the inputs is missing or `!Object.hasOwn(bundle, "index.html")`.
  - Tries to call `(await import("./explore.ts")).recordPreviewBuild(root, inputs)`; if that fails, updates the inputs to nothing (`undefined`).

*Source: [vite.ts:1418–1439](../../../../packages/vibestack/src/vite.ts#L1418-L1439)*

### `vibestackVite(options?)`

Composable Vibestack Vite dev preset combining `vibelangHmrGuard`, `designTokens`, and `mobileHmr`, with `answerAppDir` so Studio and `pnpm cli device` find the server.

*Takes optional `options` (`VibestackViteOptions`); returns `Plugin[]`.*

- Sets the plugins to `[answerAppDir(), previewBuild()]`.
- If the options' vibelang hmr is not false, appends `vibelangHmrGuard(options.vibelangHmr)` to the plugins.
- If the options' tokens is not false, appends `designTokens(options.tokens)` to the plugins.
- If the options' mobile is not false, appends `mobileHmr(options.mobile)` to the plugins.
- Returns the plugins.

*Source: [vite.ts:1445–1451](../../../../packages/vibestack/src/vite.ts#L1445-L1451)*
