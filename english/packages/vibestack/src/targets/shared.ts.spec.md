# shared.ts

*Source: [packages/vibestack/src/targets/shared.ts](../../../../../packages/vibestack/src/targets/shared.ts) · TypeScript · rev `a801f550ec2c`*

## Overview

```mermaid
flowchart LR
    writeDiskToolVersion["writeDiskToolVersion"]
    readDiskToolVersions["readDiskToolVersions"]
    buildToolProbeKey["buildToolProbeKey"]
    binaryStatKey["binaryStatKey"]
    probeToolVersion["probeToolVersion"]
    withSccacheEnv["withSccacheEnv"]
    findBinaryIn["findBinaryIn"]
    runCargoCommand["runCargoCommand"]
    withCargoLock["withCargoLock"]
    parseCargoRunCommand["parseCargoRunCommand"]
    tokenizeSimpleCommand["tokenizeSimpleCommand"]
    resolveDirectCargoCommand["resolveDirectCargoCommand"]
    shellQuoteArg["shellQuoteArg"]
    runVerifyTool["runVerifyTool"]
    finishVerifyOutcome["finishVerifyOutcome"]
    writeDiskToolVersion --> readDiskToolVersions
    buildToolProbeKey --> binaryStatKey
    probeToolVersion --> buildToolProbeKey
    withSccacheEnv --> findBinaryIn
    runCargoCommand --> findBinaryIn
    runCargoCommand --> withCargoLock
    runCargoCommand --> withSccacheEnv
    parseCargoRunCommand --> tokenizeSimpleCommand
    resolveDirectCargoCommand --> parseCargoRunCommand
    resolveDirectCargoCommand --> findBinaryIn
    resolveDirectCargoCommand --> withCargoLock
    resolveDirectCargoCommand --> shellQuoteArg
    runVerifyTool --> finishVerifyOutcome
```

## Data Shapes & Contracts

### `PreparedTrace` *(Data Shape)* · [shared.ts:17–21](../../../../../packages/vibestack/src/targets/shared.ts#L17-L21)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **traceContent** | text | required, read-only |
| **kept** | optional `Awaited<ReturnType<typeof entry>>` | required, read-only |
| **okSummary** | text | required, read-only |

### `ReplayItem` *(Data Shape)* · [shared.ts:25–28](../../../../../packages/vibestack/src/targets/shared.ts#L25-L28)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **req** | `ReplayRequest` | required, read-only |
| **resolve** | function returning nothing | required, read-only |

### `ParsedCargoRunCommand` *(Data Shape)* · [shared.ts:373–382](../../../../../packages/vibestack/src/targets/shared.ts#L373-L382)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **binName** | text | required, read-only |
| **buildArgs** | list of text | required, read-only |
| **binArgs** | list of text | required, read-only |
| **release** | yes/no flag | required, read-only |
| **profile** | text | optional, read-only |
| **target** | text | optional, read-only |
| **targetDir** | text | optional, read-only |
| **manifestPath** | text | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`PreparedReplay`** | type | `{ readonly immediate: StageOutcome } \| PreparedTrace` | [shared.ts:23](../../../../../packages/vibestack/src/targets/shared.ts#L23) |

## Behavior

### `isFormatSkipped(stages)`

*Takes `stages` (`ResolvedOwnerConfig["stages"]`); returns yes/no flag.*

Returns stages.format === "skip" || (stages as { readonly lint?: string }).lint === "skip.

*Source: [shared.ts:13–15](../../../../../packages/vibestack/src/targets/shared.ts#L13-L15)*

### `missingReplayEvidence(req)`

*Takes `req` (`ReplayRequest`); returns optional `StageOutcome`.*

Returns nothing (`undefined`) when `req.traces.every((trace) => trace.length)` and `req.traces.some((trace) => trace.some((step) => (req.model.stateType && step.state !== undefin…`, otherwise returns an object containing `ok`, `summary`, and `detail`.

*Source: [shared.ts:30–38](../../../../../packages/vibestack/src/targets/shared.ts#L30-L38)*

### `runGroupedReplayBatch(reqs, prepare, runGroup)`

*Takes `reqs` (list of `ReplayRequest`), `prepare` (function returning `Promise<{ readonly immediate: Stage…`), and `runGroup` (`(items: readonly ({ readonly req: ReplayRequest; readonly r…`); asynchronously returns list of `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runGroupedReplayBatch"])
    s2{"the reqs is empty?"}
    s1 --> s2
    s3["Return []"]
    s2 -- "Yes" --> s3
    s4["Set outcomes"]
    s2 --> s4
    s5["Set pending by group"]
    s4 --> s5
    s6["concurrent"]
    s5 --> s6
    s7["For let i = 0; i reqs.length; i += 1"]
    s6 --> s7
    s8["concurrent"]
    s7 --> s8
    s9(["Return outcomes"])
    s8 --> s9
```

- Returns an empty list if the reqs is empty.
- Sets the outcomes to `new Array<StageOutcome>(reqs.length)`.
- Sets the pending by group to `new Map<string, { idx: number; req: ReplayRequest; prep: TPrep }[]>()`.
- Runs `reqs.map((req) => prepare(req))` concurrently.
- For let i = 0; i < reqs.length; i += 1:
  - Sets `p` to the entry for `i` in prepared.
  - When `"immediate" in p`:
    - Updates `outcomes[i] = p.immediate`.
  - Otherwise:
    - Sets the request to the entry for `i` in reqs.
    - Sets the key to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}\0${Boolean(req.frozen…`.
    - Sets the list to `pendingByGroup.get(key)` (falling back to an empty list).
    - Appends `{ idx: i, req, prep: p }` to the list.
    - Saves the key in the pending by group.
- Runs `[...pendingByGroup.values()].map(async (group) => { const b…` concurrently.
- Returns the outcomes.

*Source: [shared.ts:40–77](../../../../../packages/vibestack/src/targets/shared.ts#L40-L77)*

### `EXE_SUFFIX`

What a program's file name ends in: `.exe` on Windows, nothing elsewhere.

*Returns `""` or `".exe"`.*

Sets the exe suffix (`EXE_SUFFIX`) to ".exe" when the process' platform is "win32", otherwise "".

*Source: [shared.ts:80](../../../../../packages/vibestack/src/targets/shared.ts#L80)*

### `findBinaryIn(name, extraDirs?)`

*Takes `name` (text) and optional `extraDirs` (list of text); returns optional text.*

```mermaid
flowchart TD
    s1(["findBinaryIn"])
    s2["onPath(name)"]
    s1 --> s2
    s3{"the from path exists?"}
    s2 --> s3
    s4["Return fromPath"]
    s3 -- "Yes" --> s4
    s5["For each dir in extraDirs"]
    s3 --> s5
    s6(["Return undefined"])
    s5 --> s6
```

- Calls `onPath(name)`.
- Returns the from path if the from path exists.
- Walks through each directory in the extra dirs:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns the candidate.
    On failure:
      - Skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [shared.ts:82–95](../../../../../packages/vibestack/src/targets/shared.ts#L82-L95)*

### `collectOwnerFiles(dir, skipDirs, predicate, out?, onSymlink?)`

*Takes `dir` (text), `skipDirs` (set of text), `predicate` (function returning yes/no flag), optional `out` (list of text), and optional `onSymlink` (function returning nothing); returns list of text.*

```mermaid
flowchart TD
    s1(["collectOwnerFiles"])
    s2{"!fs.existsSync(dir)?"}
    s1 --> s2
    s3["Return out"]
    s2 -- "Yes" --> s3
    s4["Sorts fs.readdirSync(dir, { withFileTypes: tr…"]
    s2 --> s4
    s5["For each item in entries"]
    s4 --> s5
    s6(["Return out"])
    s5 --> s6
```

- Returns the out if `!fs.existsSync(dir)`.
- Sorts `fs.readdirSync(dir, { withFileTypes: true })`.
- Walks through each item in the entries:
  - When `!(skipDirs.has(item.name))`:
    - Builds a temporary path alongside the destination.
    - When `item.isDirectory()`:
      - Calls `collectOwnerFiles(full, skipDirs, predicate, out, onSymlink)`.
    - Otherwise:
      - When `item.isSymbolicLink()`:
        - Calls `onSymlink?.(full)`.
      - Otherwise:
        - If `item.isFile()` and `predicate(item.name)`, appends the full to the out.
- Returns the out.

*Source: [shared.ts:97–118](../../../../../packages/vibestack/src/targets/shared.ts#L97-L118)*

### `computeOwnerFastStamps(root, files, clock?, bins?)`

*Takes `root` (text), `files` (list of text), optional `clock` (`{ maxCtimeMs: number }`), and optional `bins` (`{ name: string; path: string | undefined }[]`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["computeOwnerFastStamps"])
    s2["Set stamps"]
    s1 --> s2
    s3["For each file in files"]
    s2 --> s3
    s4["For each bin in bins ?? []"]
    s3 --> s4
    s5(["Return stamps"])
    s4 --> s5
```

- Sets the stamps to an empty list.
- Walks through each file in the files:
  - Tries the following:
    - Calls `fs.statSync(file, { bigint: true })`.
    - Parses `stat.ctimeNs / 1_000_000n` as a number.
    - If the clock exists and the ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = ctimeMs`.
    - Appends `[path.relative(root, file).replaceAll(path.sep, "/"), forma…` to the stamps.
    On failure:
      - Skips to the next iteration.
- Walks through each bin in `bins ?? []`:
  - When `bin.path`:
    - Tries the following:
      - Calls `fs.statSync(bin.path, { bigint: true })`.
      - Appends `[`bin:${bin.name}`, formatStamp(stat)]` to the stamps.
      On failure:
        - Skips to the next iteration.
- Returns the stamps.

*Source: [shared.ts:120–147](../../../../../packages/vibestack/src/targets/shared.ts#L120-L147)*

### `computeOwnerFingerprint(ownerDir, files, tag, kind, mode)`

*Takes `ownerDir` (text), `files` (list of text), `tag` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns optional text.*

- Returns nothing (`undefined`) if the files' length is missing.
- Calls `createHash("sha256")`.
- Calls `hash.update(`${tag}\0${kind}\0${mode}\0`)`.
- Walks through each file in the files:
  - Calls `path.relative(ownerDir, file).replaceAll(path.sep, "/")`.
  - Calls `hash.update(rel)`.
  - Calls `hash.update("\0")`.
  - Calls `hash.update(fileDigest(file))`.
  - Calls `hash.update("\0")`.
- Delegates to `hash.digest("hex")`.

*Source: [shared.ts:149–167](../../../../../packages/vibestack/src/targets/shared.ts#L149-L167)*

### `clearToolVersionCache()`

Calls `toolVersionCache.clear()`, then calls `toolVersionInFlight.clear()`.

*Source: [shared.ts:174–177](../../../../../packages/vibestack/src/targets/shared.ts#L174-L177)*

### `binaryStatKey(file)`

*Takes `file` (text); returns optional text.*

- Tries the following:
  - Calls `fs.realpathSync(file)`.
  - Returns ``${real}|${formatStamp(fs.statSync(real, { bigint: true }))}``.
  On failure:
    - Returns nothing (`undefined`).

*Source: [shared.ts:179–186](../../../../../packages/vibestack/src/targets/shared.ts#L179-L186)*

### `toolVersionCacheFile(cwd)`

*Takes `cwd` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["toolVersionCacheFile"])
    s2["Set directory"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Set markers"]
    s3 --> s4
    s5["For let cur = dir; ; cur = path.dirname(cur)"]
    s4 --> s5
    s6["Builds path from dir / .spec-cache / tool-ver…"]
    s5 --> s6
```

- Sets the directory to nothing (`undefined`).
- Tries to updates the directory to `fs.realpathSync(path.resolve(cwd))`; if that fails, returns nothing (`undefined`).
- Sets the markers to `["vibestack.json", ".spec-cache", "Cargo.toml", "pyproject.toml", "foundry.toml", "…`.
- For let cur = dir; ; cur = path.dirname(cur):
  - When `fs.existsSync(path.join(cur, "vibestack.json"))`:
    - Tries to builds a temporary path alongside the destination; if that fails, builds a temporary path alongside the destination.
  - If `markers.some((m) => fs.existsSync(path.join(cur, m)))`, builds a temporary path alongside the destination.
  - Gets the parent directory of `cur`.
  - If the parent is the cur or `fs.existsSync(path.join(cur, ".git"))`, exits the loop.
- Builds a temporary path alongside the destination.

*Source: [shared.ts:188–207](../../../../../packages/vibestack/src/targets/shared.ts#L188-L207)*

### `readDiskToolVersions(cacheFile)`

*Takes `cacheFile` (text); returns map from text to text.*

- Tries the following:
  - Parses `fs.readFileSync(cacheFile, "utf8")` as JSON.
  - Returns the raw's entries if the raw's version is the tool version cache version (`TOOL_VERSION_CACHE_VERSION`) and `raw.entries` and the raw's entries is an object.
  On failure: handles it with ``.
- Returns an empty object.

*Source: [shared.ts:209–217](../../../../../packages/vibestack/src/targets/shared.ts#L209-L217)*

### `writeDiskToolVersion(cacheFile, key, version)`

*Takes `cacheFile` (text), `key` (text), and `version` (text).*

- Tries the following:
  - Calls `readDiskToolVersions(cacheFile)`.
  - Returns if the entry for the key in entries is the version.
  - Lists the keys of `entries`.
  - If the keys' length is at least the tool version disk limit (`TOOL_VERSION_DISK_LIMIT`), reads `delete entries[keys[0]]`.
  - Updates `entries[key] = version`.
  - Calls `writeWhole(cacheFile, JSON.stringify({ version: TOOL_VERSION_CACHE_VERSION, entries }))`.
  On failure: handles it with ``.

*Source: [shared.ts:219–230](../../../../../packages/vibestack/src/targets/shared.ts#L219-L230)*

### `rustToolchainStamp(cwd, command, args)`

*Takes `cwd` (text), `command` (text), and `args` (list of text); returns text.*

- Sets the rustup to whether `process.env.RUSTUP_HOME` or `path.join(os.homedir(), ".rustup")`.
- Sets the cargo to whether `process.env.CARGO_HOME` or `path.join(os.homedir(), ".cargo")`.
- Sets the subcommand to the first item in the arguments when the command is "cargo" and `args[0]` and `!args[0].startsWith("-")`, otherwise nothing (`undefined`).
- Sets the plugin to whether the subcommand exists and `findBinaryIn(`cargo-${subcommand}`, [path.join(cargo, "bin")])`.
- Sets the stamps to `[ rustup, cargo, process.env.RUSTUP_TOOLCHAIN, process.env.RUSTC, subcommand === "k…`.
- Serializes `stamps` to JSON.

*Source: [shared.ts:232–243](../../../../../packages/vibestack/src/targets/shared.ts#L232-L243)*

### `buildToolProbeKey(exe, args, cwd)`

*Takes `exe` (text), `args` (list of text), and `cwd` (text); returns `{ memKey: string; diskKey?: string; }`.*

- Calls `binaryStatKey(exe)`.
- Resolves path from `cwd`.
- Transforms each item of the arguments.
- Calls `path.basename(exe).replace(/\.exe$/i, "").toLowerCase()`.
- Sets the context to `/^(?:cargo(?:-.+)?|rustc|rustfmt|verus)$/.test(baseName) ? rustToolchainStamp(resol…`.
- Calls `createHash("sha256").update(JSON.stringify([exe, exeStat, argStamps, context, resolvedC…`.
- Returns `{ memKey, diskKey: exeStat ? memKey : undefined }`.

*Source: [shared.ts:245–262](../../../../../packages/vibestack/src/targets/shared.ts#L245-L262)*

### `probeToolVersion(exe, args, cwd)`

*Takes `exe` (optional text), `args` (list of text), and `cwd` (text); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["probeToolVersion"])
    s2{"the exe is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["buildToolProbeKey(exe, args, cwd)"]
    s2 --> s4
    s5{"the tool version cache already contains the…?"}
    s4 --> s5
    s6["toolVersionCache.get(memKey)"]
    s5 -- "Yes" --> s6
    s7["Set cache file"]
    s5 --> s7
    s8{"the cache file exists and the disk key exis…?"}
    s7 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["toolVersionInFlight.get(memKey)"]
    s8 --> s10
    s11{"the pending exists?"}
    s10 --> s11
    s12["Return pending"]
    s11 -- "Yes" --> s12
    s13["(async () = { try { const r = await exec(exe,…"]
    s11 --> s13
    s14["Stores memKey → task in toolVersionInFlight"]
    s13 --> s14
    s15(["Return task"])
    s14 --> s15
```

- Returns nothing (`undefined`) if the exe is missing.
- Calls `buildToolProbeKey(exe, args, cwd)`.
- If the tool version cache already contains the mem key, looks up the mem key in the tool version cache.
- Sets the cache file to `toolVersionCacheFile(cwd)` when the disk key exists, otherwise nothing (`undefined`).
- When the cache file exists and the disk key exists:
  - Sets the persisted to `readDiskToolVersions(cacheFile)[diskKey]`.
  - When the persisted is a string:
    - Saves the mem key in the tool version cache.
    - Returns the persisted.
- Looks up the mem key in the tool version in flight.
- Returns the pending if the pending exists.
- Calls `(async () => { try { const r = await exec(exe, args, cwd); const version = r.status ===…`.
- Saves the mem key in the tool version in flight.
- Returns the task.

*Source: [shared.ts:264–299](../../../../../packages/vibestack/src/targets/shared.ts#L264-L299)*

### `resolveCargoWorkspaceRoot(cwd)`

*Takes `cwd` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveCargoWorkspaceRoot"])
    s2["Resolves path from cwd"]
    s1 --> s2
    s3["Set nearest manifest"]
    s2 --> s3
    s4["For let cur = start; ; cur = path.dirname(cur)"]
    s3 --> s4
    s5(["Return nearestManifest ?? start"])
    s4 --> s5
```

- Resolves path from `cwd`.
- Sets the nearest manifest to nothing (`undefined`).
- For let cur = start; ; cur = path.dirname(cur):
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(manifestPath)`:
    - Updates `nearestManifest ??= cur`.
    - Tries to returns the cur if `/^\s*\[workspace\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, handles it with ``.
  - Gets the parent directory of `cur`.
  - If the parent is the cur or `fs.existsSync(path.join(cur, ".git"))`, exits the loop.
- Returns the nearest manifest (falling back to the start).

*Source: [shared.ts:303–318](../../../../../packages/vibestack/src/targets/shared.ts#L303-L318)*

### `withCargoLock(cwd, fn)`

*Takes `cwd` (text) and `fn` (function returning async `T`); asynchronously returns `T`.*

- Sets the lock key to `path.resolve(cwd, process.env.CARGO_TARGET_DIR)` when `process.env.CARGO_TARGET_DIR`, otherwise `re…`.
- Sets the prior to `cargoLocks.get(lockKey)` (falling back to `Promise.resolve()`).
- Sets the release to nothing (`undefined`).
- Sets the current to `new Promise<void>((resolve) => { release = resolve; })`.
- Calls `prior.then(() => current, () => current)`.
- Saves the lock key in the cargo locks.
- Awaits `prior.catch(() => {})`.
- Runs with guaranteed cleanup:
  - Delegates to `fn()`.
  Always afterwards:
    - Calls `release()`.
    - If `cargoLocks.get(lockKey)` is the tail, removes the lock key from the cargo locks.

*Source: [shared.ts:320–336](../../../../../packages/vibestack/src/targets/shared.ts#L320-L336)*

### `isCargoNetworkFailure(output)`

*Takes `output` (text); returns yes/no flag.*

Delegates to `/failed to download|could not connect|network|failed to get `|spurious network|failed t…`.

*Source: [shared.ts:338–340](../../../../../packages/vibestack/src/targets/shared.ts#L338-L340)*

### `withSccacheEnv(env?)`

*Takes optional `env` (`NodeJS.ProcessEnv`).*

Returns the environment if `process.env.RUSTC_WRAPPER` or `env?.RUSTC_WRAPPER`, calls `findBinaryIn("sccache", [path.join(os.homedir(), ".cargo", "bin")])`, and returns the environment when the sccache is missing, otherwise returns `{ ...env, RUSTC_WRAPPER: sccache }`.

*Source: [shared.ts:342–347](../../../../../packages/vibestack/src/targets/shared.ts#L342-L347)*

### `runCargoCommand(args, cwd, env?, cancellation?)`

*Takes `args` (list of text), `cwd` (text), optional `env` (`NodeJS.ProcessEnv`), and optional `cancellation` (`AbortSignal`); asynchronously returns `{ ok: boolean; output: string; }`.*

Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])`, returns an object containing `ok` and `output` if the cargo exe is missing, and delegates to `withCargoLock(cwd, async () => { const mergedEnv = withSccacheEnv(env); const runEnv = …`.

*Source: [shared.ts:349–371](../../../../../packages/vibestack/src/targets/shared.ts#L349-L371)*

### `tokenizeSimpleCommand(command)`

*Takes `command` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["tokenizeSimpleCommand"])
    s2["Trims whitespace from command"]
    s1 --> s2
    s3{"the trimmed is missing or /[;&/()$\r\n]/.te…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set tokens"]
    s3 --> s5
    s6["Set cur"]
    s5 --> s6
    s7["Set quote"]
    s6 --> s7
    s8["For let i = 0; i trimmed.length; i++"]
    s7 --> s8
    s9{"the quote exists?"}
    s8 --> s9
    s10["Return undefined"]
    s9 -- "Yes" --> s10
    s11{"the cur exists?"}
    s9 --> s11
    s12["Appends cur to tokens"]
    s11 -- "Yes" --> s12
    s13(["Return tokens"])
    s11 --> s13
```

- Trims whitespace from `command`.
- Returns nothing (`undefined`) if the trimmed is missing or `/[;&|<>()$`\r\n]/.test(trimmed)`.
- Sets the tokens to an empty list.
- Sets the cur to "".
- Sets the quote to nothing (`undefined`).
- For let i = 0; i < trimmed.length; i++:
  - Sets the ch to the entry for `i` in trimmed.
  - When the quote exists:
    - When the ch is the quote:
      - Updates the quote to nothing (`undefined`).
    - Otherwise:
      - When the ch is "\\" and the quote is '"' and `i + 1` is below the trimmed's length:
        - Updates `cur += trimmed[++i]`.
      - Otherwise:
        - Updates `cur += ch`.
  - Otherwise:
    - When the ch is '"' or the ch is "'":
      - Updates the quote to the ch.
    - Otherwise:
      - When `/\s/.test(ch)`:
        - When the cur exists:
          - Appends the cur to the tokens.
          - Updates the cur to "".
      - Otherwise:
        - Updates `cur += ch`.
- Returns nothing (`undefined`) if the quote exists.
- If the cur exists, appends the cur to the tokens.
- Returns the tokens.

*Source: [shared.ts:387–410](../../../../../packages/vibestack/src/targets/shared.ts#L387-L410)*

### `parseCargoRunCommand(command)`

*Takes `command` (text); returns optional `ParsedCargoRunCommand`.*

```mermaid
flowchart TD
    s1(["parseCargoRunCommand"])
    s2["tokenizeSimpleCommand(command)"]
    s1 --> s2
    s3{"the tokens is missing or the tokens' length…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["tokens.indexOf(--, 2)"]
    s3 --> s5
    s6["Set cargo flags"]
    s5 --> s6
    s7["Set bin arguments"]
    s6 --> s7
    s8["Set bin name"]
    s7 --> s8
    s9["Set release"]
    s8 --> s9
    s10["Set profile"]
    s9 --> s10
    s11["Set target"]
    s10 --> s11
    s12["Set target directory"]
    s11 --> s12
    s13["Set manifest path"]
    s12 --> s13
    s14["Set build arguments"]
    s13 --> s14
    s15["For let i = 0; i cargoFlags.length; i++"]
    s14 --> s15
    s16{"the bin name is missing?"}
    s15 --> s16
    s17["Return undefined"]
    s16 -- "Yes" --> s17
    s18(["Return { binName, buildArgs, binArgs, rele…"])
    s16 --> s18
```

- Calls `tokenizeSimpleCommand(command)`.
- Returns nothing (`undefined`) if the tokens is missing or the tokens' length is below 3 or the first item in the tokens is not "cargo" or `tokens[1]` is not "run".
- Calls `tokens.indexOf("--", 2)`.
- Sets the cargo flags to `tokens.slice(2, sep)` when the sep is at least 0, otherwise `tokens.slice(2)`.
- Sets the bin arguments to `tokens.slice(sep + 1)` when the sep is at least 0, otherwise an empty list.
- Sets the bin name to nothing (`undefined`).
- Sets the release to false.
- Sets the profile to nothing (`undefined`).
- Sets the target to nothing (`undefined`).
- Sets the target directory to nothing (`undefined`).
- Sets the manifest path to nothing (`undefined`).
- Sets the build arguments to an empty list.
- For let i = 0; i < cargoFlags.length; i++:
  - Sets the tok to the entry for `i` in cargoFlags.
  - When the cargo bool flags (`CARGO_BOOL_FLAGS`) already contains the tok:
    - If the tok is "--release", updates the release to true.
    - If the tok is neither "-q" nor "--quiet", appends the tok to the build arguments.
    - Skips to the next iteration.
  - Calls `tok.indexOf("=")`.
  - Sets the flag to `tok.slice(0, eq)` when the eq is at least 0, otherwise the tok.
  - Returns nothing (`undefined`) if the cargo value flags (`CARGO_VALUE_FLAGS`) does not contain the flag.
  - Sets the value to `tok.slice(eq + 1)` when the eq is at least 0, otherwise `cargoFlags[++i]`.
  - Returns nothing (`undefined`) if the value is missing.
  - When the flag is "--bin":
    - Updates the bin name to the value.
  - Otherwise:
    - When the flag is "--profile":
      - Updates the profile to the value.
    - Otherwise:
      - When the flag is "--target":
        - Updates the target to the value.
      - Otherwise:
        - When the flag is "--target-dir":
          - Updates the target directory to the value.
        - Otherwise:
          - If the flag is "--manifest-path", updates the manifest path to the value.
  - Appends the flag to the build arguments.
- Returns nothing (`undefined`) when the bin name is missing, otherwise returns an object containing `binName`, `binArgs`, and `profile`.

*Source: [shared.ts:412–458](../../../../../packages/vibestack/src/targets/shared.ts#L412-L458)*

### `resolveCargoTargetExecutable(parsed, cwd, env?)`

*Takes `parsed` (`ParsedCargoRunCommand`), `cwd` (text), and optional `env` (`NodeJS.ProcessEnv`); returns text.*

Sets the base directory to `path.dirname(path.resolve(cwd, parsed.manifestPath))` when `parsed.manifestPath`, otherwise the working directory, sets the target directory to `path.resolve(cwd, parsed.targetDir)` when `parsed.targetDir`, otherwise `env.CARGO_TARGET_DIR ? pat…`, sets the profile directory to the parsed's profile (falling back to `(parsed.release ? "release" : "debug")`), and returns `parsed.target ? path.join(targetDir, parsed.target, profileDir, `${parsed.binName}${EXE_S…`.

*Source: [shared.ts:460–475](../../../../../packages/vibestack/src/targets/shared.ts#L460-L475)*

### `shellQuoteArg(arg)`

*Takes `arg` (text); returns text.*

Returns `/[\s"]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg` when the process' platform is "win32", otherwise returns `/[^A-Za-z0-9_@%+=:,./-]/.test(arg) ? `'${arg.replaceAll("'", "'\\''")}'` : arg`.

*Source: [shared.ts:477–482](../../../../../packages/vibestack/src/targets/shared.ts#L477-L482)*

### `resolveDirectCargoCommand(command, cwd, env?)`

*Takes `command` (text), `cwd` (text), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["resolveDirectCargoCommand"])
    s2["parseCargoRunCommand(command)"]
    s1 --> s2
    s3{"the parsed is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["findBinaryIn(cargo, [path.join(os.homedir(), …"]
    s3 --> s5
    s6{"the cargo exe is missing?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set build arguments"]
    s6 --> s8
    s9["withCargoLock(cwd, async () = { const first =…"]
    s8 --> s9
    s10{"the built's status is not 0 or built.stopped?"}
    s9 --> s10
    s11["Return undefined"]
    s10 -- "Yes" --> s11
    s12["Set executable"]
    s10 --> s12
    s13["For each line in built.stdout.split(/\r?\n/)"]
    s12 --> s13
    s14["Set candidate"]
    s13 --> s14
    s15{"!fs.existsSync(candidate)?"}
    s14 --> s15
    s16["Return undefined"]
    s15 -- "Yes" --> s16
    s17["Joins [shellQuoteArg(candidate), ...parsed.bi…"]
    s15 --> s17
```

- Calls `parseCargoRunCommand(command)`.
- Returns nothing (`undefined`) if the parsed is missing.
- Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])`.
- Returns nothing (`undefined`) if the cargo exe is missing.
- Sets the build arguments to `["build", "--message-format=json-render-diagnostics", ...parsed.buildArgs]`.
- Awaits `withCargoLock(cwd, async () => { const first = await exec(cargoExe, buildArgs, cwd, env…`.
- Returns nothing (`undefined`) if the built's status is not 0 or `built.stopped`.
- Sets the executable to nothing (`undefined`).
- Walks through each line in `built.stdout.split(/\r?\n/)`:
  - When the line starts with "{":
    - Tries the following:
      - Parses `line` as JSON.
      - If the message's reason is "compiler-artifact" and the message's target name is the parsed's bin name and `msg.target?.kind?.includes("bin")` and `typeof msg.executable` is `…`, updates the executable to the message's executable.
      On failure: handles it with ``.
- Sets the candidate to the executable (falling back to `resolveCargoTargetExecutable(parsed, cwd, env)`).
- Returns nothing (`undefined`) if `!fs.existsSync(candidate)`.
- Joins `[shellQuoteArg(candidate), ...parsed.binArgs.map(shellQuoteArg)]` with " ".

*Source: [shared.ts:484–517](../../../../../packages/vibestack/src/targets/shared.ts#L484-L517)*

### `finishVerifyOutcome(ok, output, okSummary, failSummary, onSuccess?)`

*Takes `ok` (yes/no flag), `output` (text), `okSummary` (text), `failSummary` (text), and optional `onSuccess` (function returning nothing); returns `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`.*

If the ok exists, calls `onSuccess?.()`, then returns an object containing `ok`, `detail`, and `cacheable`.

*Source: [shared.ts:519–533](../../../../../packages/vibestack/src/targets/shared.ts#L519-L533)*

### `runVerifyTool(exe, args, cwd, okSummary, failSummary, cancellation?, onSuccess?)`

*Takes `exe` (text), `args` (list of text), `cwd` (text), `okSummary` (text), `failSummary` (text), optional `cancellation` (`AbortSignal`), and optional `onSuccess` (function returning nothing); asynchronously returns `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`.*

Awaits `exec(exe, args, cwd, process.env, undefined, cancellation)`, trims whitespace from ``${r.stdout}\n${r.stderr}``, and delegates to `finishVerifyOutcome(r.status === 0 && !r.stopped, out, okSummary, failSummary, onSucces…`.

*Source: [shared.ts:535–547](../../../../../packages/vibestack/src/targets/shared.ts#L535-L547)*
