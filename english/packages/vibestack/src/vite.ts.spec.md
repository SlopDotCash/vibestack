# vite.ts

*Source: [packages/vibestack/src/vite.ts](../../../../packages/vibestack/src/vite.ts) · TypeScript · rev `3db876d60b1b`*

## Data Shapes & Contracts

### `VibelangHmrGuardOptions` *(Data Shape)* · [vite.ts:40–43](../../../../packages/vibestack/src/vite.ts#L40-L43)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **enabled** | yes/no flag | optional |

### `DesignTokensOptions` *(Data Shape)* · [vite.ts:45–48](../../../../packages/vibestack/src/vite.ts#L45-L48)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **tokens** | text | optional |

### `MobileHmrOptions` *(Data Shape)* · [vite.ts:50–61](../../../../packages/vibestack/src/vite.ts#L50-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **safeAreaOverlay** | yes/no flag | optional |
| **wakeReconnect** | yes/no flag | optional |
| **allowedHosts** | list of text | optional |
| **warmup** | list of text or `false` | optional |
| **optimizeDeps** | list of text or `false` | optional |

### `VibestackViteOptions` *(Data Shape)* · [vite.ts:63–70](../../../../packages/vibestack/src/vite.ts#L63-L70)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **vibelangHmr** | `VibelangHmrGuardOptions` or `false` | optional |
| **tokens** | `DesignTokensOptions` or `false` | optional |
| **mobile** | `MobileHmrOptions` or `false` | optional |

### `CachedDep` *(Data Shape)* · [vite.ts:210–213](../../../../packages/vibestack/src/vite.ts#L210-L213)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required, read-only |
| **paths** | list of text | required, read-only |

### `DepCacheEntry` *(Data Shape)* · [vite.ts:215–218](../../../../packages/vibestack/src/vite.ts#L215-L218)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **stamp** | text | required, read-only |
| **deps** | list of `CachedDep` | required, read-only |

### `EnvVibeState` *(Data Shape)* · [vite.ts:402–407](../../../../packages/vibestack/src/vite.ts#L402-L407)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **compileRev** | number | required |
| **lastVibeFailed** | yes/no flag | required |
| **compiledCode** | map from text to text | required |
| **prefetchedLoad** | `Map<string, { rev: number; result: VibeLoadResult; watchFiles: string[]…` | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`AnyModuleNode`** | type | `ModuleNode` or `EnvironmentModuleNode` | [vite.ts:208](../../../../packages/vibestack/src/vite.ts#L208) |
| **`VibeLoadResult`** | type | `{ code?: string; map?: unknown } \| string \| null \| undefined` | [vite.ts:328](../../../../packages/vibestack/src/vite.ts#L328) |
| **`ChannelListener`** | type | function returning nothing | [vite.ts:329](../../../../packages/vibestack/src/vite.ts#L329) |

## Behavior

### `slash(filePath)`

*Takes `filePath` (text); returns text.*

Delegates to `filePath.replaceAll("\\", "/")`.

*Source: [vite.ts:123–125](../../../../packages/vibestack/src/vite.ts#L123-L125)*

### `cleanId(id)`

*Takes `id` (text); returns text.*

Calls `id.indexOf("?")`, then returns whether the index is below `0 ? id : id.slice(0, idx)`.

*Source: [vite.ts:127–130](../../../../packages/vibestack/src/vite.ts#L127-L130)*

### `canonicalPaths(filePath)`

*Takes `filePath` (text); returns list of text.*

- Calls `slash(path.resolve(filePath))`.
- Tries the following:
  - Calls `slash(fs.realpathSync(filePath))`.
  - Returns whether the real is `resolved ? [resolved] : [resolved, real]`.
  On failure:
    - Returns `[resolved]`.

*Source: [vite.ts:132–140](../../../../packages/vibestack/src/vite.ts#L132-L140)*

### `isVibeFile(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

Calls `slash(filePath)`, then returns whether `VIBE_EXT.test(normalized)` or `VIBE_MODULE_OUTPUT.test(normalized)`.

*Source: [vite.ts:142–145](../../../../packages/vibestack/src/vite.ts#L142-L145)*

### `vibeCacheKey(idOrFile)`

*Takes `idOrFile` (text); returns text.*

Calls `cleanId(idOrFile)`, sets the source to whether the cleaned ends with ".vibex.jsx" and `!fs.existsSync(cleaned)` and `fs.existsSync(cleaned.…`, and delegates to `slash(path.resolve(source))`.

*Source: [vite.ts:147–153](../../../../packages/vibestack/src/vite.ts#L147-L153)*

### `isNativeVibeDecl(filePath, specifier)`

*Takes `filePath` (text) and `specifier` (text); returns yes/no flag.*

- Sets the text to nothing (`undefined`).
- Tries to updates the text to `fs.readFileSync(filePath, "utf8")`; if that fails, returns false.
- Sets the quoted to ``"${specifier}"``.
- Returns whether the text is `export * from ${quoted};\n` or the text is ``export * from ${quoted};\nexport { def…`.

*Source: [vite.ts:155–166](../../../../packages/vibestack/src/vite.ts#L155-L166)*

### `isGeneratedVibeDecl(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isGeneratedVibeDecl"])
    s2["slash(filePath)"]
    s1 --> s2
    s3{"VIBE_DECL_DIR.test(normalized) or VIBE_SIDE…?"}
    s2 --> s3
    s4["Return true"]
    s3 -- "Yes" --> s4
    s5{"the normalized ends with .d.vibe.ts or the …?"}
    s3 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7{"the normalized ends with .d.ts and !/\.d\.[…?"}
    s5 --> s7
    s8["filePath.slice(0, -.d.ts.length)"]
    s7 -- "Yes" --> s8
    s9(["Return false"])
    s7 --> s9
```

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

*Takes `filePath` (text); returns yes/no flag.*

Sets the directory to the process's environment vibelang cache directory, then returns whether `Boolean(dir)` and `path.dirname(path.resolve(filePath)) === path.resolve(dir!)` and `/^[A-Za-z0…`.

*Source: [vite.ts:183–186](../../../../packages/vibestack/src/vite.ts#L183-L186)*

### `resolveRelativeImport(fromFile, specifier)`

*Takes `fromFile` (text) and `specifier` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolveRelativeImport"])
    s2{"the specifier does not start with .?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Resolves path from path.dirname(fromFile) / s…"]
    s2 --> s4
    s5["Set candidates"]
    s4 --> s5
    s6{"/\.[cm]?jsx?$/.test(base)?"}
    s5 --> s6
    s7["base.replace(/\.[cm]?jsx?$/, )"]
    s6 -- "Yes" --> s7
    s8["For each ext in RESOLVE_EXTS"]
    s6 --> s8
    s9["For each index in INDEX_FILES"]
    s8 --> s9
    s10["For each candidate in candidates"]
    s9 --> s10
    s11(["Return undefined"])
    s10 --> s11
```

- Returns nothing (`undefined`) if the specifier does not start with ".".
- Resolves path from `path.dirname(fromFile)` / `specifier`.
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

*Takes `text` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["extractRelativeSpecifiers"])
    s2["Set specs"]
    s1 --> s2
    s3["For each re in [SIDE_EFFECT_IMPORT, FROM_IMPO…"]
    s2 --> s3
    s4(["Return [...specs]"])
    s3 --> s4
```

- Sets the specs to `new Set<string>()`.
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

```mermaid
flowchart TD
    s1(["createVibeDepTracker"])
    s2["Set cache"]
    s1 --> s2
    s3["Set directDeps(filePath)"]
    s2 --> s3
    s4["Set isTransitiveDep(vibeFiles, targetPaths)"]
    s3 --> s4
    s5(["Return { isTransitiveDep }"])
    s4 --> s5
```

- Sets the cache to `new Map<string, DepCacheEntry>()`.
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
    - If the resolved exists, appends an object containing `file` and `paths` to the deps.
  - If the cache's size is at least the dep cache limit (`DEP_CACHE_LIMIT`), calls `cache.clear()`.
  - Saves the file path in the cache.
  - Returns the deps.
- Helper **`isTransitiveDep(vibeFiles, targetPaths)`:**
  - Sets the visited to `new Set<string>()`.
  - Sets the queue to an empty list.
  - Walks through each file in the vibe files:
    - Appends the file to the queue.
  - While the queue is non-empty:
    - Calls `queue.pop()`.
    - Walks through each dep in `directDeps(current)`:
      - Walks through each `p` in its paths:
        - Returns true if the target paths already contains `p`.
      - Sets the key to `dep.paths[0]`.
      - When the visited does not contain the key:
        - Adds the key to the visited.
        - Appends its file to the queue.
  - Returns false.
- Returns `{ isTransitiveDep }`.

*Source: [vite.ts:233–284](../../../../packages/vibestack/src/vite.ts#L233-L284)*

### `hasVibeImporter(modules)`

*Takes `modules` (list of `AnyModuleNode`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasVibeImporter"])
    s2["Set visited"]
    s1 --> s2
    s3["Set stack"]
    s2 --> s3
    s4["For stack.length 0"]
    s3 --> s4
    s5(["Return false"])
    s4 --> s5
```

- Sets the visited to `new Set<AnyModuleNode>()`.
- Sets the stack to `[...modules]`.
- While the stack is non-empty:
  - Calls `stack.pop()`.
  - When `!(visited.has(mod))`:
    - Adds the mod to the visited.
    - Walks through each importer in the mod's importers:
      - Returns true if `importer.file` and its file is a vibe file.
      - Appends the importer to the stack.
- Returns false.

*Source: [vite.ts:286–299](../../../../packages/vibestack/src/vite.ts#L286-L299)*

### `loadedVibeFiles(graph)`

*Takes `graph` (optional `{ idToModuleMap: Map<string, AnyModuleNode> }`); returns list of text.*

```mermaid
flowchart TD
    s1(["loadedVibeFiles"])
    s2{"the graph is missing?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set files"]
    s2 --> s4
    s5["For each mod in graph.idToModuleMap.values()"]
    s4 --> s5
    s6(["Return [...files]"])
    s5 --> s6
```

- Returns an empty list if the graph is missing.
- Sets the files to `new Set<string>()`.
- Walks through each mod in `graph.idToModuleMap.values()`:
  - If `mod.file` and its file is a vibe file, adds its file to the files.
- Returns `[...files]`.

*Source: [vite.ts:301–308](../../../../packages/vibestack/src/vite.ts#L301-L308)*

### `extractHook(hook)`

*Takes `hook` (`Fn | { handler: Fn } | undefined`); returns optional `Fn`.*

Returns nothing (`undefined`) when the hook is missing, otherwise returns whether `typeof hook` is `"function" ? hook : hook.handler`.

*Source: [vite.ts:310–313](../../../../packages/vibestack/src/vite.ts#L310-L313)*

### `replaceHook(target, key, wrapped)`

*Takes `target` (map from text to any value), `key` (text), and `wrapped` (`Fn`).*

- Sets the existing to the entry for the key in target.
- When the existing is an object and the existing is set and `"handler" in existing`:
  - Updates `(existing as { handler: Fn }).handler = wrapped`.
- Otherwise:
  - Updates `target[key] = wrapped`.

*Source: [vite.ts:315–326](../../../../packages/vibestack/src/vite.ts#L315-L326)*

### `runWithVibeErrorSpy(channel, work, onError)`

*Takes `channel` (optional `{ send?: (payload: unknown) => void }`), `work` (function returning async `T`), and `onError` (function returning nothing); asynchronously returns `{ result: T; sentVibeError: boolean; }`.*

```mermaid
flowchart TD
    s1(["runWithVibeErrorSpy"])
    s2["Set sent vibe error"]
    s1 --> s2
    s3["Set listeners"]
    s2 --> s3
    s4["Set on send"]
    s3 --> s4
    s5{"the channel exists and the channel's send i…?"}
    s4 --> s5
    s6["listeners = channelListeners.get(channel)"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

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

*Takes `id` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasCustomVibeQuery"])
    s2["id.indexOf(?)"]
    s1 --> s2
    s3{"the query index is below 0?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["id.slice(queryIndex + 1)"]
    s3 --> s5
    s6{"the raw query is missing?"}
    s5 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8["For each part in rawQuery.split(&)"]
    s6 --> s8
    s9(["Return false"])
    s8 --> s9
```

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

Returns the result if the result is a string or the result is missing, sets the map to `{ ...result.map }` when `result.map` and the result's map is an object, otherwise the result's map, and returns `{ ...result, ...(map !== undefined ? { map } : {}) }`.

*Source: [vite.ts:396–400](../../../../packages/vibestack/src/vite.ts#L396-L400)*

### `vibelangHmrGuard(options?)`

Guards `vibelang-vite` during `vite` dev so edits to unrelated `.tsx`/`.ts` files (or to `.ts` files whose `.vibe` dependents compile to identical JavaScript) do not trigger redundant VibeLang project compiles or unnecessary full reloads; unchanged `.vibe` outputs fall through to React Fast Refresh.

*Takes optional `options` (`VibelangHmrGuardOptions`); returns `Plugin`.*

```mermaid
flowchart TD
    s1(["vibelangHmrGuard"])
    s2["Set enabled"]
    s1 --> s2
    s3["createVibeDepTracker()"]
    s2 --> s3
    s4["Set environment states"]
    s3 --> s4
    s5["Set getEnvState(name)"]
    s4 --> s5
    s6["Set anyEnvFailed()"]
    s5 --> s6
    s7["Set bumpAllEnvs()"]
    s6 --> s7
    s8["Set last graph"]
    s7 --> s8
    s9["Set isRelevantToVibe(file, modules, graph, fa…"]
    s8 --> s9
    s10["service_impl"]
    s9 --> s10
```

- Sets the enabled to the options' enabled (falling back to true).
- Calls `createVibeDepTracker()`.
- Sets the environment states to `new Map<string, EnvVibeState>()`.
- Helper **`getEnvState(name)`:**
  - Sets the key to name ?? "client.
  - Looks up the key in the environment states.
  - When the state is missing:
    - Updates the state to an object containing `compileRev`, `lastVibeFailed`, and `compiledCode`.
    - Saves the key in the environment states.
  - Returns the state.
- Helper **`anyEnvFailed()`:**
  - Walks through each state in `envStates.values()`:
    - Returns true if `state.lastVibeFailed`.
  - Returns false.
- Helper **`bumpAllEnvs()`:**
  - Walks through each state in `envStates.values()`:
    - Increments its compile rev.
    - Calls `state.prefetchedLoad.clear()`.
- Sets the last graph to nothing (`undefined`).
- Helper **`isRelevantToVibe(file, modules, graph, failed)`:**
  - Calls `slash(file)`.
  - Returns false if `NON_VIBE_FILE.test(normalized)` or `IGNORED_JSON.test(normalized)`.
  - Returns true if the failed exists.
  - Returns true if the normalized is a vibe file or `CONFIG_JSON.test(normalized)`.
  - Returns false if `!WATCHED_SCRIPT.test(normalized)` and the normalized does not end with ".json".
  - Returns true if the modules is non-empty and the modules has vibe importer.
  - Calls `loadedVibeFiles(graph)`.
  - Returns false if the vibes is empty.
  - Sets the target paths to `new Set(canonicalPaths(file))`.
  - Delegates to `depTracker.isTransitiveDep(vibes, targetPaths)`.
- **`configureServer(server)`** — Updates the last graph to `server.environments?.client?.moduleGraph` (falling back to `server.moduleGr…`).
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
      - When its file is missing or its file is not a vibe file:
        - Appends the mod to the kept.
        - Skips to the next iteration.
      - Sets the mod ID to its ID (falling back to its file).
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
    - Returns an empty list if the file is a compiler cache file or the file is generated vibe decl.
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

*Takes `root` (text) and optional `configured` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["discoverTokensFile"])
    s2{"the configured exists?"}
    s1 --> s2
    s3["Resolves path from root / configured"]
    s2 -- "Yes" --> s3
    s4["Resolves path from root"]
    s2 --> s4
    s5["For let depth = 0; depth 4; depth++"]
    s4 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- When the configured exists:
  - Resolves path from `root` / `configured`.
  - When `fs.existsSync(resolved)` and `fs.statSync(resolved).isDirectory()`:
    - Builds a temporary path alongside the destination.
    - Returns `fs.existsSync(nested) ? nested : undefined`.
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
- Resolves path from `root`.
- For let depth = 0; depth < 4; depth++:
  - Walks through each candidate in `[ path.join(dir, "tokens.json"), path.join(dir, "packages",…`:
    - Returns the candidate if `fs.existsSync(candidate)`.
  - Gets the parent directory of `dir`.
  - If the parent is the directory, exits the loop.
  - Updates the directory to the parent.
- Returns nothing (`undefined`).

*Source: [vite.ts:658–680](../../../../packages/vibestack/src/vite.ts#L658-L680)*

### `readTextOrUndefined(file)`

*Takes `file` (text); returns optional text.*

- Tries to read file `file`; if that fails, returns nothing (`undefined`).

*Source: [vite.ts:682–688](../../../../packages/vibestack/src/vite.ts#L682-L688)*

### `writeFileAtomicIfChanged(file, text, shouldCommit, beforeRename?)`

*Takes `file` (text), `text` (text), `shouldCommit` (function returning yes/no flag), and optional `beforeRename` (function returning nothing).*

```mermaid
flowchart TD
    s1(["writeFileAtomicIfChanged"])
    s2{"!shouldCommit()?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["fsp.readFile(file, utf8).catch(() = undefined)"]
    s2 --> s4
    s5{"the existing is the text?"}
    s4 --> s5
    s6["Return void"]
    s5 -- "Yes" --> s6
    s7["Creates directory path.dirname(file)"]
    s5 --> s7
    s8["Set temporary"]
    s7 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
```

- Returns if `!shouldCommit()`.
- Awaits `fsp.readFile(file, "utf8").catch(() => undefined)`.
- Returns if the existing is the text.
- Creates directory `path.dirname(file)`.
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

*Takes `initialCss` (text); returns text.*

Joins `[
    `const INITIAL_TOKENS_CSS = ${JSON.stringify(initialCss)};`,
    `let pendingObserver = null;`,
    `function findTokenAnchor() {`,
    `  const styles = document.querySelectorAll("style[data-vite-dev-id]");`,
    `  for (const s of styles) {`,
    `    const id = s.getAttribute("data-vite-dev-id") || "";`,
    `    if (/(?:tokens|theme|main|styles)\\.css(?:$|\\?)/i.test(id)) return s;`,
    `  }`,
    `  return null;`,
    `}`,
    `function placeTokenStyle(el) {`,
    `  const anchor = findTokenAnchor();`,
    `  if (anchor) {`,
    `    if (anchor.nextSibling !== el) anchor.insertAdjacentElement("afterend", el);`,
    `    return true;`,
    `  }`,
    `  if (!el.isConnected) document.head.appendChild(el);`,
    `  return false;`,
    `}`,
    `function applyTokensCss(css) {`,
    `  if (pendingObserver) { pendingObserver.disconnect(); pendingObserver = null; }`,
    `  const existing = document.querySelector("style[data-vibestack-tokens]");`,
    `  if (!css) { existing?.remove(); return; }`,
    `  const el = existing ?? document.createElement("style");`,
    `  if (!existing) el.setAttribute("data-vibestack-tokens", "1");`,
    `  el.textContent = css;`,
    `  if (!placeTokenStyle(el) && typeof MutationObserver === "function") {`,
    `    pendingObserver = new MutationObserver(() => {`,
    `      if (placeTokenStyle(el) && pendingObserver) { pendingObserver.disconnect(); pendingObserver = null; }`,
    `    });`,
    `    pendingObserver.observe(document.head, { childList: true });`,
    `  }`,
    `}`,
    `if (INITIAL_TOKENS_CSS) applyTokensCss(INITIAL_TOKENS_CSS);`,
    `if (import.meta.hot) {`,
    `  import.meta.hot.on("vibestack:tokens", (data) => {`,
    `    if (data && typeof data.css === "string") applyTokensCss(data.css);`,
    `  });`,
    `  import.meta.hot.dispose(() => {`,
    `    if (pendingObserver) { pendingObserver.disconnect(); pendingObserver = null; }`,
    `  });`,
    `}`,
    "",
  ]` with "\n".

*Source: [vite.ts:710–756](../../../../packages/vibestack/src/vite.ts#L710-L756)*

### `invalidateGeneratedCss(server, targetFiles, broadcast?)`

*Takes `server` (`ViteDevServer`), `targetFiles` (set of text), and optional `broadcast` (yes/no flag).*

```mermaid
flowchart TD
    s1(["invalidateGeneratedCss"])
    s2["Set graph"]
    s1 --> s2
    s3["Date.now()"]
    s2 --> s3
    s4["Set to update"]
    s3 --> s4
    s5["Set visitCssImporters(mod)"]
    s4 --> s5
    s6["For each target in targetFiles"]
    s5 --> s6
    s7{"the to update's size is 0?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["For each mod in toUpdate"]
    s7 --> s9
    s10{"the broadcast is missing?"}
    s9 --> s10
    s11["Return void"]
    s10 -- "Yes" --> s11
    s12["Maps each item of [...toUpdate] .filter((mod)…"]
    s10 --> s12
    s13{"the updates is non-empty?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
```

- Sets the graph to `server.environments?.client?.moduleGraph` (falling back to the server's module graph).
- Calls `Date.now()`.
- Sets the to update to `new Set<AnyModuleNode>()`.
- Helper **`visitCssImporters(mod)`:**
  - Returns if the to update already contains the mod.
  - Adds the mod to the to update.
  - Walks through each importer in the mod's importers:
    - If `importer.file` and `/\.css$/i.test(importer.file)`, calls `visitCssImporters(importer)`.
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
- Transforms each item of `[...toUpdate]
    .filter((mod) => {
      if (!mod.url || !/\.css(?:\?|$)/i.test(mod.url) || mod.type === "asset") return false;
      for (const importer of mod.importers) {
        if (importer.file && /\.css$/i.test(importer.file)) return false;
      }
      return true;
    })`.
- When the updates is non-empty:
  - Sets the channel to `server.environments?.client?.hot` (falling back to the server's ws).
  - Calls `channel.send({ type: "update", updates })`.

*Source: [vite.ts:758–807](../../../../packages/vibestack/src/vite.ts#L758-L807)*

### `watchTokensPath(file, onTrigger)`

*Takes `file` (text) and `onTrigger` (function returning nothing); returns function returning nothing.*

```mermaid
flowchart TD
    s1(["watchTokensPath"])
    s2["Gets the parent directory of file"]
    s1 --> s2
    s3["Gets the file name of file"]
    s2 --> s3
    s4["Set directory watcher"]
    s3 --> s4
    s5["Set file watcher"]
    s4 --> s5
    s6["Set retry timer"]
    s5 --> s6
    s7["Set closed"]
    s6 --> s7
    s8["Set scheduleReattach(attempt)"]
    s7 --> s8
    s9["Set attachFile(attempt)"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["attachFile(0)"]
    s10 --> s11
    s12["closed = true"]
    s11 --> s12
    s13{"the retry timer exists?"}
    s12 --> s13
    s14["clearTimeout(retryTimer)"]
    s13 -- "Yes" --> s14
    s15["Closes dirWatcher"]
    s13 --> s15
    s16["dirWatcher = undefined"]
    s15 --> s16
    s17["Closes fileWatcher"]
    s16 --> s17
    s18["fileWatcher = undefined"]
    s17 --> s18
```

- Gets the parent directory of `file`.
- Gets the file name of `file`.
- Sets the directory watcher to nothing (`undefined`).
- Sets the file watcher to nothing (`undefined`).
- Sets the retry timer to nothing (`undefined`).
- Sets the closed to false.
- Helper **`scheduleReattach(attempt)`:**
  - Returns if the closed exists or the attempt exceeds 4.
  - If the retry timer exists, calls `clearTimeout(retryTimer)`.
  - Updates the retry timer to `setTimeout(() => { retryTimer = undefined; if (!closed) att…`.
  - Calls `retryTimer.unref?.()`.
- Helper **`attachFile(attempt)`:**
  - Returns if the closed exists.
  - Closes the file watcher.
  - Updates the file watcher to nothing (`undefined`).
  - When `!fs.existsSync(file)`:
    - Calls `scheduleReattach(attempt)`.
    - Returns.
  - Tries the following:
    - Updates the file watcher to `fs.watch(file, { persistent: false }, (eventType) => { if (…`.
    - Helper **`fileWatcher.on("error")`:**
      - Closes the file watcher.
      - Updates the file watcher to nothing (`undefined`).
      - Calls `scheduleReattach(0)`.
    On failure:
      - Updates the file watcher to nothing (`undefined`).
      - Calls `scheduleReattach(attempt)`.
- Tries the following:
  - Updates the directory watcher to `fs.watch(dir, { persistent: false }, (_eventType, filename)…`.
  - Helper **`dirWatcher.on("error")`** — Closes the directory watcher, then updates the directory watcher to nothing (`undefined`).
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
- Sets the tokens canonical to `new Set<string>()`.
- Sets the generated tokens canonical to `new Set<string>()`.
- Sets the generated theme canonical to `new Set<string>()`.
- Sets the generated css canonical to `new Set<string>()`.
- Sets the error shown to false.
- Sets the last error stamp to nothing (`undefined`).
- Sets the last built content to nothing (`undefined`).
- Sets the last built stamp to nothing (`undefined`).
- Sets the last theme css to nothing (`undefined`).
- Sets the last tokens css to nothing (`undefined`).
- Sets the fast path css to "".
- Sets the generated writes to `new Map<string, string>()`.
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
  - Builds a temporary path alongside the destination.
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
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Helper **`stillCurrent()`** — Returns whether the gen is the persist gen.
  - Updates the persist queue to `persistQueue.then(async () => { if (!stillCurrent()) return…`.
- Helper **`rebuildTokens(server, allowTransientRetry)`:**
  - Returns false if the tokens file is missing or the tokens directory is missing.
  - Sets the current stamp to nothing (`undefined`).
  - Tries the following:
    - Calls `fs.statSync(tokensFile)`.
    - Sets the stamp to ``${stat.mtimeMs}:${stat.ctimeMs}:${stat.size}``.
    - Updates the current stamp to the stamp.
    - Returns false if the stamp is the last built stamp.
    - Reads file `tokensFile`.
    - Updates the last built stamp to the stamp.
    - Returns false if the text is the last built content and the error shown is missing.
    - Calls `parseTokens(JSON.parse(text))`.
    - Calls `tokensCss(tokens)`.
    - Calls `themeCss(tokens)`.
    - Sets the channel to `server.environments?.client?.hot` (falling back to the server's ws).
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
      - Sets the channel to `server.environments?.client?.hot` (falling back to the server's ws).
      - Calls `channel.send({ type: "error", err: { message: `Design tokens error: ${message}`, stack:…`.
      - Returns false.
- **`configResolved(config)`** — Updates the base to whether `normalizeBasePrefix(config.base || "/")`, then calls `resolveTokens(config.root)`.
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates the detach watcher to nothing (`undefined`).
  - Calls `resolveTokens(server.config.root)`.
  - Returns if the tokens file is missing.
  - Calls `server.watcher.add(tokensFile)`.
  - Helper **`onChange(file)`** — If `canonicalPaths(file).some((p) => tokensCanonical.has(p))`, calls `rebuildTokens(server)`.
  - Calls `server.watcher.on("change", onChange)`.
  - Calls `server.watcher.on("add", onChange)`.
  - Calls `watchTokensPath(tokensFile, () => rebuildTokens(server))`.
  - Updates the detach watcher to `() => { if (enoentRetry) { clearTimeout(enoentRetry); enoen…`.
  - Helper **`server.httpServer?.once("close")`** — Calls `detachWatcher?.()`, then updates the detach watcher to nothing (`undefined`).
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

*Takes `rawBase` (text); returns text.*

Returns "" if the raw base is missing or the raw base is "/" or the raw base starts with ".", then delegates to `rawBase.replace(/\/$/, "")`.

*Source: [vite.ts:1126–1129](../../../../packages/vibestack/src/vite.ts#L1126-L1129)*

### `mobileHmrClientSource(epoch, safeAreaOverlay, wakeReconnect, basePrefix)`

*Takes `epoch` (text), `safeAreaOverlay` (yes/no flag), `wakeReconnect` (yes/no flag), and `basePrefix` (text); returns text.*

```mermaid
flowchart TD
    s1(["mobileHmrClientSource"])
    s2["Set epoch URL"]
    s1 --> s2
    s3["Set lines"]
    s2 --> s3
    s4{"the safe area overlay exists?"}
    s3 --> s4
    s5["Appends const OVERLAY_CSS = \.backdrop { pa…"]
    s4 -- "Yes" --> s5
    s6{"the wake reconnect exists?"}
    s4 --> s6
    s7["Appends const INITIAL_EPOCH = ${JSON.string…"]
    s6 -- "Yes" --> s7
    s8{"the safe area overlay exists or the wake re…?"}
    s6 --> s8
    s9["Appends if (import.meta.hot) { to lines"]
    s8 -- "Yes" --> s9
    s10(["Return ${lines.join(\n)}\n"])
    s8 --> s10
```

- Sets the epoch URL to ``${basePrefix}${HMR_EPOCH_PATH}``.
- Sets the lines to an empty list.
- If the safe area overlay exists, appends ``const OVERLAY_CSS = \`.backdrop { padding: max(env(safe-ar…` to the lines.
- If the wake reconnect exists, appends ``const INITIAL_EPOCH = ${JSON.stringify(epoch)};`` to the lines.
- If the safe area overlay exists or the wake reconnect exists, appends ``if (import.meta.hot) {`` to the lines.
- Returns ``${lines.join("\n")}\n``.

*Source: [vite.ts:1131–1248](../../../../packages/vibestack/src/vite.ts#L1131-L1248)*

### `packageNameOf(spec)`

*Takes `spec` (text); returns text.*

Splits `spec` on "/", then returns `spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]`.

*Source: [vite.ts:1252–1255](../../../../packages/vibestack/src/vite.ts#L1252-L1255)*

### `readDeclaredDeps(pkgJsonPath)`

*Takes `pkgJsonPath` (text); returns map from text to text.*

- Tries the following:
  - Parses `fs.readFileSync(pkgJsonPath, "utf8")` as JSON.
  - Returns `{ ...raw.dependencies, ...raw.devDependencies }`.
  On failure:
    - Returns an empty object.

*Source: [vite.ts:1257–1267](../../../../packages/vibestack/src/vite.ts#L1257-L1267)*

### `findWorkspacePackageJson(root, name)`

*Takes `root` (text) and `name` (text); returns optional text.*

- Resolves path from `root`.
- For ; ; :
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(candidate)`:
    - Tries to delegates to `fs.realpathSync(candidate)`; if that fails, returns the candidate.
  - Gets the parent directory of `dir`.
  - Returns nothing (`undefined`) if the parent is the directory.
  - Updates the directory to the parent.

*Source: [vite.ts:1269–1284](../../../../packages/vibestack/src/vite.ts#L1269-L1284)*

### `resolvableDeps(root, candidates)`

*Takes `root` (text) and `candidates` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["resolvableDeps"])
    s2["Builds path from root / package.json"]
    s1 --> s2
    s3["createRequire(pkgJsonPath)"]
    s2 --> s3
    s4["readDeclaredDeps(pkgJsonPath)"]
    s3 --> s4
    s5["Set has package JSON"]
    s4 --> s5
    s6["Set workspace reqs"]
    s5 --> s6
    s7["For each [name, version] in Object.entries(de…"]
    s6 --> s7
    s8["Set found"]
    s7 --> s8
    s9["For each dep in candidates"]
    s8 --> s9
    s10(["Return found"])
    s9 --> s10
```

- Builds a temporary path alongside the destination.
- Calls `createRequire(pkgJsonPath)`.
- Calls `readDeclaredDeps(pkgJsonPath)`.
- Sets the has package JSON to whether `Object.keys(declared).length` exceeds 0.
- Sets the workspace reqs to an empty list.
- Walks through each entry (`name` and `version`) in `Object.entries(declared)`:
  - When `!(typeof version !== "string" || !version.startsWith("workspace:"))`:
    - Calls `findWorkspacePackageJson(root, name)`.
    - If the ws package path exists, appends an object containing `name` and `deps` to the workspace reqs.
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

*Takes `root` (text) and `candidates` (list of text); returns list of text.*

Filters the candidates to items where `fs.existsSync(path.resolve(root, rel))`.

*Source: [vite.ts:1326–1328](../../../../packages/vibestack/src/vite.ts#L1326-L1328)*

### `mobileHmr(options?)`

Adds mobile WebView and attached-device HMR resilience: - Merges `.local` into `server.allowedHosts` and local/LAN/Capacitor origins into `server.cors` - Patches `<vite-error-overlay>` Shadow DOM styles with safe-area insets - Serves `/@vibestack-hmr-epoch` and checks liveness on phone wake/online without spurious reloads - Pre-includes resolvable core deps in `optimizeDeps.include` and configures `server.warmup`

*Takes optional `options` (`MobileHmrOptions`); returns `Plugin`.*

- Sets the safe area overlay to the options' safe area overlay (falling back to true).
- Sets the wake reconnect to the options' wake reconnect (falling back to true).
- Sets the extra hosts to the options' allowed hosts (falling back to `[".local"]`).
- Calls `crypto.randomUUID()`.
- Sets the base to "".
- **`config(userConfig)`:**
  - Resolves path from `userConfig.root ?? process.cwd()`.
  - Sets the out to an empty object.
  - Sets the server to an empty object.
  - When the user config's server allowed hosts is not true:
    - Sets the existing to the user config's server allowed hosts when the user config's server allowed hosts is an array, otherwise an empty list.
    - Filters the extra hosts to items where `!existing.includes(host)`.
    - If the missing is non-empty, updates `server.allowedHosts = missing`.
  - If the user config's server cors is undefined, updates `server.cors = { origin: [LOCAL_AND_LAN_ORIGIN, CAPACITOR_ORIGIN] }`.
  - When the options' warmup is not false:
    - Sets the warmup candidates to the options' warmup (falling back to `existingWarmupFiles(root, DEFAULT_WARMUP_FILES)`).
    - Sets the existing warmup to `userConfig.server?.warmup?.clientFiles` (falling back to an empty list).
    - Filters the warmup candidates to items where `!existingWarmup.includes(file)`.
    - If the missing warmup is non-empty, updates `server.warmup = { clientFiles: missingWarmup }`.
  - If `Object.keys(server).length` exceeds 0, updates `out.server = server`.
  - When the options' optimize deps is not false:
    - Sets the dep candidates to the options' optimize deps (falling back to `resolvableDeps(root, CORE_OPTIMIZE_DEPS)`).
    - Sets the existing include to `userConfig.optimizeDeps?.include` (falling back to an empty list).
    - Filters the dep candidates to items where `!existingInclude.includes(dep)`.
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

*Takes optional `options` (`VibestackViteOptions`); returns list of `Plugin`.*

```mermaid
flowchart TD
    s1(["vibestackVite"])
    s2["Set plugins"]
    s1 --> s2
    s3{"the options' vibelang hmr is not false?"}
    s2 --> s3
    s4["Appends vibelangHmrGuard(options.vibelangHm…"]
    s3 -- "Yes" --> s4
    s5{"the options' tokens is not false?"}
    s3 --> s5
    s6["Appends designTokens(options.tokens) to plu…"]
    s5 -- "Yes" --> s6
    s7{"the options' mobile is not false?"}
    s5 --> s7
    s8["Appends mobileHmr(options.mobile) to plugins"]
    s7 -- "Yes" --> s8
    s9(["Return plugins"])
    s7 --> s9
```

- Sets the plugins to `[answerAppDir(), previewBuild()]`.
- If the options' vibelang hmr is not false, appends `vibelangHmrGuard(options.vibelangHmr)` to the plugins.
- If the options' tokens is not false, appends `designTokens(options.tokens)` to the plugins.
- If the options' mobile is not false, appends `mobileHmr(options.mobile)` to the plugins.
- Returns the plugins.

*Source: [vite.ts:1445–1451](../../../../packages/vibestack/src/vite.ts#L1445-L1451)*
