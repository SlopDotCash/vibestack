# shared.ts

*Source: [packages/vibestack/src/targets/shared.ts](../../../../../packages/vibestack/src/targets/shared.ts) · TypeScript · rev `a801f550ec2c`*

## Types & Contracts

- **`PreparedTrace`** *(interface)* — readonly `traceContent: string`, readonly `kept: Awaited<ReturnType<typeof entry>> | undefined`, readonly `okSummary: string` · [shared.ts:17–21](../../../../../packages/vibestack/src/targets/shared.ts#L17-L21)
- **`PreparedReplay`** *(type)* — { readonly immediate: StageOutcome } | PreparedTrace · [shared.ts:23](../../../../../packages/vibestack/src/targets/shared.ts#L23)
- **`ReplayItem`** *(interface)* — readonly `req: ReplayRequest`, readonly `resolve: (outcome: StageOutcome) => void` · [shared.ts:25–28](../../../../../packages/vibestack/src/targets/shared.ts#L25-L28)
- **`ParsedCargoRunCommand`** *(interface)* — readonly `binName: string`, readonly `buildArgs: readonly string[]`, readonly `binArgs: readonly string[]`, readonly `release: boolean`, readonly `profile?: string`, readonly `target?: string`, readonly `targetDir?: string`, readonly `manifestPath?: string` · [shared.ts:373–382](../../../../../packages/vibestack/src/targets/shared.ts#L373-L382)

## Behavior

### `isFormatSkipped(stages)`

*Takes `stages` (`ResolvedOwnerConfig["stages"]`); returns `boolean`.*

Returns stages.format === "skip" || (stages as { readonly lint?: string }).lint === "skip.

*Source: [shared.ts:13–15](../../../../../packages/vibestack/src/targets/shared.ts#L13-L15)*

### `missingReplayEvidence(req)`

*Takes `req` (`ReplayRequest`); returns `StageOutcome | undefined`.*

Returns nothing (`undefined`) when `req.traces.every((trace) => trace.length)` and `req.traces.some((trace) => trace.some((step) => (req.model.stateType && step.state !== undefin…`, otherwise returns `{ ok: false, summary: `no Quint observations to replay for ${req.spec.name}`, detail: "Ch…`.

*Source: [shared.ts:30–38](../../../../../packages/vibestack/src/targets/shared.ts#L30-L38)*

### `runGroupedReplayBatch(reqs, prepare, runGroup)`

*Takes `reqs` (`readonly ReplayRequest[]`), `prepare` (`(req: ReplayRequest) => Promise<{ readonly immediate: Stage…`), and `runGroup` (`(items: readonly ({ readonly req: ReplayRequest; readonly r…`); asynchronously returns `Promise<StageOutcome[]>`.*

- Returns an empty list if the reqs is empty.
- Sets the outcomes to whether `new Array<StageOutcome>(reqs.length)`.
- Sets the pending by group to whether `new Map<string, { idx: number; req: ReplayRequest; prep: TPrep }[]>()`.
- Runs `reqs.map((req) => prepare(req))` concurrently.
- For let i = 0; i < reqs.length; i += 1:
  - Sets the p to the entry for the i in prepared.
  - When `"immediate" in p`:
    - Updates `outcomes[i] = p.immediate`.
  - Otherwise:
    - Sets the request to the entry for the i in reqs.
    - Sets the key to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}\0${Boolean(req.frozen…`.
    - Sets the list to `pendingByGroup.get(key) ?? []`.
    - Appends `{ idx: i, req, prep: p }` to the list.
    - Saves the key in the pending by group.
- Runs `[...pendingByGroup.values()].map(async (group) => { const b…` concurrently.
- Returns the outcomes.

*Source: [shared.ts:40–77](../../../../../packages/vibestack/src/targets/shared.ts#L40-L77)*

### `EXE_SUFFIX`

What a program's file name ends in: `.exe` on Windows, nothing elsewhere.

*Returns `"" | ".exe"`.*

Sets the exe suffix (`EXE_SUFFIX`) to ".exe" when the process' platform is "win32", otherwise "".

*Source: [shared.ts:80](../../../../../packages/vibestack/src/targets/shared.ts#L80)*

### `findBinaryIn(name, extraDirs?)`

*Takes `name` (`string`) and optional `extraDirs` (`readonly string[]`); returns `string | undefined`.*

- Calls `onPath(name)`.
- Returns the from path if the from path exists.
- Walks through each directory in the extra dirs:
  - Calls `path.join(dir, name)`.
  - Tries the following:
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns the candidate.
    On failure:
      - Skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [shared.ts:82–95](../../../../../packages/vibestack/src/targets/shared.ts#L82-L95)*

### `collectOwnerFiles(dir, skipDirs, predicate, out?, onSymlink?)`

*Takes `dir` (`string`), `skipDirs` (`ReadonlySet<string>`), `predicate` (`(name: string) => boolean`), optional `out` (`string[]`), and optional `onSymlink` (`(file: string) => void`); returns `string[]`.*

- Returns the out if `!fs.existsSync(dir)`.
- Calls `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name…`.
- Walks through each item in the entries:
  - When `!(skipDirs.has(item.name))`:
    - Calls `path.join(dir, item.name)`.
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

*Takes `root` (`string`), `files` (`readonly string[]`), optional `clock` (`{ maxCtimeMs: number }`), and optional `bins` (`readonly { name: string; path: string | undefined }[]`); returns `readonly [string, string][]`.*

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

*Takes `ownerDir` (`string`), `files` (`readonly string[]`), `tag` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `string | undefined`.*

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

*Takes `file` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `fs.realpathSync(file)`.
  - Returns ``${real}|${formatStamp(fs.statSync(real, { bigint: true }))}``.
  On failure:
    - Returns nothing (`undefined`).

*Source: [shared.ts:179–186](../../../../../packages/vibestack/src/targets/shared.ts#L179-L186)*

### `toolVersionCacheFile(cwd)`

*Takes `cwd` (`string`); returns `string | undefined`.*

- Sets the directory to nothing (`undefined`).
- Tries to updates the directory to `fs.realpathSync(path.resolve(cwd))`; if that fails, returns nothing (`undefined`).
- Sets the markers to `["vibestack.json", ".spec-cache", "Cargo.toml", "pyproject.toml", "foundry.toml", "…`.
- For let cur = dir; ; cur = path.dirname(cur):
  - When `fs.existsSync(path.join(cur, "vibestack.json"))`:
    - Tries to delegates to `path.join(cacheDirectory(cur), "tool-versions.json")`; if that fails, delegates to `path.join(cur, ".spec-cache", "tool-versions.json")`.
  - If `markers.some((m) => fs.existsSync(path.join(cur, m)))`, delegates to `path.join(cur, ".spec-cache", "tool-versions.json")`.
  - Calls `path.dirname(cur)`.
  - If the parent is the cur or `fs.existsSync(path.join(cur, ".git"))`, exits the loop.
- Delegates to `path.join(dir, ".spec-cache", "tool-versions.json")`.

*Source: [shared.ts:188–207](../../../../../packages/vibestack/src/targets/shared.ts#L188-L207)*

### `readDiskToolVersions(cacheFile)`

*Takes `cacheFile` (`string`); returns `Record<string, string>`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(cacheFile, "utf8"))`.
  - Returns the raw's entries if the raw's version is the tool version cache version (`TOOL_VERSION_CACHE_VERSION`) and `raw.entries` and the raw's entries is an object.
  On failure: handles it with ``.
- Returns an empty object.

*Source: [shared.ts:209–217](../../../../../packages/vibestack/src/targets/shared.ts#L209-L217)*

### `writeDiskToolVersion(cacheFile, key, version)`

*Takes `cacheFile` (`string`), `key` (`string`), and `version` (`string`).*

- Tries the following:
  - Calls `readDiskToolVersions(cacheFile)`.
  - Returns if the entry for the key in entries is the version.
  - Calls `Object.keys(entries)`.
  - If the keys' length is at least the tool version disk limit (`TOOL_VERSION_DISK_LIMIT`), reads `delete entries[keys[0]]`.
  - Updates `entries[key] = version`.
  - Calls `writeWhole(cacheFile, JSON.stringify({ version: TOOL_VERSION_CACHE_VERSION, entries }))`.
  On failure: handles it with ``.

*Source: [shared.ts:219–230](../../../../../packages/vibestack/src/targets/shared.ts#L219-L230)*

### `rustToolchainStamp(cwd, command, args)`

*Takes `cwd` (`string`), `command` (`string`), and `args` (`readonly string[]`); returns `string`.*

- Sets the rustup to whether `process.env.RUSTUP_HOME` or `path.join(os.homedir(), ".rustup")`.
- Sets the cargo to whether `process.env.CARGO_HOME` or `path.join(os.homedir(), ".cargo")`.
- Sets the subcommand to the first item in the arguments when the command is "cargo" and `args[0]` and `!args[0].startsWith("-")`, otherwise nothing (`undefined`).
- Sets the plugin to whether the subcommand exists and `findBinaryIn(`cargo-${subcommand}`, [path.join(cargo, "bin")])`.
- Sets the stamps to whether `[ rustup, cargo, process.env.RUSTUP_TOOLCHAIN, process.env.RUSTC, subcommand` is `"k…`.
- Delegates to `JSON.stringify(stamps)`.

*Source: [shared.ts:232–243](../../../../../packages/vibestack/src/targets/shared.ts#L232-L243)*

### `buildToolProbeKey(exe, args, cwd)`

*Takes `exe` (`string`), `args` (`readonly string[]`), and `cwd` (`string`); returns `{ memKey: string; diskKey?: string; }`.*

- Calls `binaryStatKey(exe)`.
- Calls `path.resolve(cwd)`.
- Calls `args.map((arg) => { if (!arg || arg.startsWith("-")) return arg; const abs = path.isAbs…`.
- Calls `path.basename(exe).replace(/\.exe$/i, "").toLowerCase()`.
- Sets the context to `/^(?:cargo(?:-.+)?|rustc|rustfmt|verus)$/.test(baseName) ? rustToolchainStamp(resol…`.
- Calls `createHash("sha256").update(JSON.stringify([exe, exeStat, argStamps, context, resolvedC…`.
- Returns `{ memKey, diskKey: exeStat ? memKey : undefined }`.

*Source: [shared.ts:245–262](../../../../../packages/vibestack/src/targets/shared.ts#L245-L262)*

### `probeToolVersion(exe, args, cwd)`

*Takes `exe` (`string | undefined`), `args` (`string[]`), and `cwd` (`string`); asynchronously returns `Promise<string | undefined>`.*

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

*Takes `cwd` (`string`); returns `string`.*

- Calls `path.resolve(cwd)`.
- Sets the nearest manifest to nothing (`undefined`).
- For let cur = start; ; cur = path.dirname(cur):
  - Calls `path.join(cur, "Cargo.toml")`.
  - When `fs.existsSync(manifestPath)`:
    - Updates `nearestManifest ??= cur`.
    - Tries to returns the cur if `/^\s*\[workspace\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, handles it with ``.
  - Calls `path.dirname(cur)`.
  - If the parent is the cur or `fs.existsSync(path.join(cur, ".git"))`, exits the loop.
- Returns `nearestManifest ?? start`.

*Source: [shared.ts:303–318](../../../../../packages/vibestack/src/targets/shared.ts#L303-L318)*

### `withCargoLock(cwd, fn)`

*Takes `cwd` (`string`) and `fn` (`() => Promise<T>`); asynchronously returns `Promise<T>`.*

- Sets the lock key to `path.resolve(cwd, process.env.CARGO_TARGET_DIR)` when `process.env.CARGO_TARGET_DIR`, otherwise `re…`.
- Sets the prior to `cargoLocks.get(lockKey) ?? Promise.resolve()`.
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

*Takes `output` (`string`); returns `boolean`.*

Delegates to `/failed to download|could not connect|network|failed to get `|spurious network|failed t…`.

*Source: [shared.ts:338–340](../../../../../packages/vibestack/src/targets/shared.ts#L338-L340)*

### `withSccacheEnv(env?)`

*Takes optional `env` (`NodeJS.ProcessEnv`).*

Returns the environment if `process.env.RUSTC_WRAPPER` or `env?.RUSTC_WRAPPER`, calls `findBinaryIn("sccache", [path.join(os.homedir(), ".cargo", "bin")])`, and returns the environment when the sccache is missing, otherwise returns `{ ...env, RUSTC_WRAPPER: sccache }`.

*Source: [shared.ts:342–347](../../../../../packages/vibestack/src/targets/shared.ts#L342-L347)*

### `runCargoCommand(args, cwd, env?, cancellation?)`

*Takes `args` (`string[]`), `cwd` (`string`), optional `env` (`NodeJS.ProcessEnv`), and optional `cancellation` (`AbortSignal`); asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])`, returns `{ ok: false, output: "cargo is not installed or not on PATH" }` if the cargo exe is missing, and delegates to `withCargoLock(cwd, async () => { const mergedEnv = withSccacheEnv(env); const runEnv = …`.

*Source: [shared.ts:349–371](../../../../../packages/vibestack/src/targets/shared.ts#L349-L371)*

### `tokenizeSimpleCommand(command)`

*Takes `command` (`string`); returns `string[] | undefined`.*

- Calls `command.trim()`.
- Returns nothing (`undefined`) if the trimmed is missing or `/[;&|<>()$`\r\n]/.test(trimmed)`.
- Sets the tokens to an empty list.
- Sets the cur to "".
- Sets the quote to nothing (`undefined`).
- For let i = 0; i < trimmed.length; i++:
  - Sets the ch to the entry for the i in trimmed.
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

*Takes `command` (`string`); returns `ParsedCargoRunCommand | undefined`.*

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
  - Sets the tok to the entry for the i in cargoFlags.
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
- Returns nothing (`undefined`) when the bin name is missing, otherwise returns `{ binName, buildArgs, binArgs, release, ...(profile ? { profile } : {}), ...(target ? { t…`.

*Source: [shared.ts:412–458](../../../../../packages/vibestack/src/targets/shared.ts#L412-L458)*

### `resolveCargoTargetExecutable(parsed, cwd, env?)`

*Takes `parsed` (`ParsedCargoRunCommand`), `cwd` (`string`), and optional `env` (`NodeJS.ProcessEnv`); returns `string`.*

Sets the base directory to `path.dirname(path.resolve(cwd, parsed.manifestPath))` when `parsed.manifestPath`, otherwise the working directory, sets the target directory to `path.resolve(cwd, parsed.targetDir)` when `parsed.targetDir`, otherwise `env.CARGO_TARGET_DIR ? pat…`, sets the profile directory to `parsed.profile ?? (parsed.release ? "release" : "debug")`, and returns `parsed.target ? path.join(targetDir, parsed.target, profileDir, `${parsed.binName}${EXE_S…`.

*Source: [shared.ts:460–475](../../../../../packages/vibestack/src/targets/shared.ts#L460-L475)*

### `shellQuoteArg(arg)`

*Takes `arg` (`string`); returns `string`.*

Returns `/[\s"]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg` when the process' platform is "win32", otherwise returns `/[^A-Za-z0-9_@%+=:,./-]/.test(arg) ? `'${arg.replaceAll("'", "'\\''")}'` : arg`.

*Source: [shared.ts:477–482](../../../../../packages/vibestack/src/targets/shared.ts#L477-L482)*

### `resolveDirectCargoCommand(command, cwd, env?)`

*Takes `command` (`string`), `cwd` (`string`), and optional `env` (`NodeJS.ProcessEnv`); asynchronously returns `Promise<string | undefined>`.*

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
      - Calls `JSON.parse(line)`.
      - If the message's reason is "compiler-artifact" and the message's target name is the parsed's bin name and `msg.target?.kind?.includes("bin")` and `typeof msg.executable` is `…`, updates the executable to the message's executable.
      On failure: handles it with ``.
- Sets the candidate to `executable ?? resolveCargoTargetExecutable(parsed, cwd, env)`.
- Returns nothing (`undefined`) if `!fs.existsSync(candidate)`.
- Delegates to `[shellQuoteArg(candidate), ...parsed.binArgs.map(shellQuoteArg)].join(" ")`.

*Source: [shared.ts:484–517](../../../../../packages/vibestack/src/targets/shared.ts#L484-L517)*

### `finishVerifyOutcome(ok, output, okSummary, failSummary, onSuccess?)`

*Takes `ok` (`boolean`), `output` (`string`), `okSummary` (`string`), `failSummary` (`string`), and optional `onSuccess` (`() => void`); returns `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`.*

If the ok exists, calls `onSuccess?.()`, then returns `{ ok, summary: ok ? okSummary : failSummary, detail: ok ? "" : output, cacheable: ok, }`.

*Source: [shared.ts:519–533](../../../../../packages/vibestack/src/targets/shared.ts#L519-L533)*

### `runVerifyTool(exe, args, cwd, okSummary, failSummary, cancellation?, onSuccess?)`

*Takes `exe` (`string`), `args` (`string[]`), `cwd` (`string`), `okSummary` (`string`), `failSummary` (`string`), optional `cancellation` (`AbortSignal`), and optional `onSuccess` (`() => void`); asynchronously returns `Promise<{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }>`.*

Awaits `exec(exe, args, cwd, process.env, undefined, cancellation)`, calls ``${r.stdout}\n${r.stderr}`.trim()`, and delegates to `finishVerifyOutcome(r.status === 0 && !r.stopped, out, okSummary, failSummary, onSucces…`.

*Source: [shared.ts:535–547](../../../../../packages/vibestack/src/targets/shared.ts#L535-L547)*
