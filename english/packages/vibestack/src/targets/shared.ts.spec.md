# shared.ts

*Source: [packages/vibestack/src/targets/shared.ts](../../../../../packages/vibestack/src/targets/shared.ts) · TypeScript · rev `a801f550ec2c`*

## Types & Contracts

- **`PreparedTrace`** *(interface)* — readonly `traceContent: string`, readonly `kept: Awaited<ReturnType<typeof entry>> | undefined`, readonly `okSummary: string` · [shared.ts:17–21](../../../../../packages/vibestack/src/targets/shared.ts#L17-L21)
- **`PreparedReplay`** *(type)* — { readonly immediate: StageOutcome } | PreparedTrace · [shared.ts:23](../../../../../packages/vibestack/src/targets/shared.ts#L23)
- **`ReplayItem`** *(interface)* — readonly `req: ReplayRequest`, readonly `resolve: (outcome: StageOutcome) => void` · [shared.ts:25–28](../../../../../packages/vibestack/src/targets/shared.ts#L25-L28)
- **`ParsedCargoRunCommand`** *(interface)* — readonly `binName: string`, readonly `buildArgs: readonly string[]`, readonly `binArgs: readonly string[]`, readonly `release: boolean`, readonly `profile?: string`, readonly `target?: string`, readonly `targetDir?: string`, readonly `manifestPath?: string` · [shared.ts:373–382](../../../../../packages/vibestack/src/targets/shared.ts#L373-L382)

## Behavior

### `isFormatSkipped(stages)`

*Takes `stages: ResolvedOwnerConfig["stages"]`; returns `boolean`.*

Returns `stages.format === "skip" || (stages as { readonly lint?: string }).lint === "skip"`.

*Source: [shared.ts:13–15](../../../../../packages/vibestack/src/targets/shared.ts#L13-L15)*

### `missingReplayEvidence(req)`

*Takes `req: ReplayRequest`; returns `StageOutcome | undefined`.*

Returns `undefined` if `req.traces.every((trace) => trace.length)` and `req.traces.some((trace) => trace.some((step) => (req.model.stateType && step.state !== undefin…`, then returns `{ ok: false, summary: `no Quint observations to replay for ${req.spec.name}`, detail: "Ch…`.

*Source: [shared.ts:30–38](../../../../../packages/vibestack/src/targets/shared.ts#L30-L38)*

### `runGroupedReplayBatch(reqs, prepare, runGroup)`

*Takes `reqs: readonly ReplayRequest[]`, `prepare: (req: ReplayRequest) => Promise<{ readonly imme…`, `runGroup: (items: readonly ({ readonly req: ReplayRequest…`; asynchronously returns `Promise<StageOutcome[]>`.*

- Returns `[]` if `reqs` is empty.
- Computes `outcomes` as `new Array<StageOutcome>(reqs.length)`.
- Computes `pendingByGroup` as `new Map<string, { idx: number; req: ReplayRequest; prep: TPrep }[]>()`.
- Runs `reqs.map((req) => prepare(req))` concurrently (as `prepared`).
- **For let i = 0; i < reqs.length; i += 1:**
  - Computes `p` as `prepared[i]`.
  - **If** `"immediate" in p`:
    - Updates `outcomes[i] = p.immediate`.
  - **Otherwise:**
    - Computes `req` as `reqs[i]`.
    - Computes `key` as ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}\0${Boolean(req.frozen…`.
    - Computes `list` as `pendingByGroup.get(key) ?? []`.
    - Calls `list.push({ idx: i, req, prep: p })`.
    - Saves `key` in `pendingByGroup`.
- Runs `[...pendingByGroup.values()].map(async (group) => { const b…` concurrently.
- Returns `outcomes`.

*Source: [shared.ts:40–77](../../../../../packages/vibestack/src/targets/shared.ts#L40-L77)*

### `EXE_SUFFIX`

What a program's file name ends in: `.exe` on Windows, nothing elsewhere.

*Returns `"" | ".exe"`.*

Computes `EXE_SUFFIX` as `process.platform === "win32" ? ".exe" : ""`.

*Source: [shared.ts:80](../../../../../packages/vibestack/src/targets/shared.ts#L80)*

### `findBinaryIn(name, extraDirs)`

*Takes `name: string`, `extraDirs: readonly string[]`; returns `string | undefined`.*

- Calls `onPath(name)` (as `fromPath`).
- Returns `fromPath` if `fromPath`.
- **For const dir of extraDirs:**
  - Calls `path.join(dir, name)` (as `candidate`).
  - **Tries the following:**
    - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
    - Returns `candidate`.
    **On failure:**
      - Reads `continue;`.
- Returns `undefined`.

*Source: [shared.ts:82–95](../../../../../packages/vibestack/src/targets/shared.ts#L82-L95)*

### `collectOwnerFiles(dir, skipDirs, predicate, out, onSymlink?)`

*Takes `dir: string`, `skipDirs: ReadonlySet<string>`, `predicate: (name: string) => boolean`, `out: string[]`, `onSymlink: (file: string) => void`; returns `string[]`.*

- Returns `out` if `!fs.existsSync(dir)`.
- Calls `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name…` (as `entries`).
- **For const item of entries:**
  - If `skipDirs` already contains `item.name`, reads `continue;`.
  - Calls `path.join(dir, item.name)` (as `full`).
  - **If** `item.isDirectory()`:
    - Calls `collectOwnerFiles(full, skipDirs, predicate, out, onSymlink)`.
  - **Otherwise:**
    - **If** `item.isSymbolicLink()`:
      - Calls `onSymlink?.(full)`.
    - **Otherwise:**
      - If `item.isFile()` and `predicate(item.name)`, calls `out.push(full)`.
- Returns `out`.

*Source: [shared.ts:97–118](../../../../../packages/vibestack/src/targets/shared.ts#L97-L118)*

### `computeOwnerFastStamps(root, files, clock?, bins?)`

*Takes `root: string`, `files: readonly string[]`, `clock: { maxCtimeMs: number }`, `bins: readonly { name: string; path: string | undefin…`; returns `readonly [string, string][]`.*

- Computes `stamps` as `[]`.
- **For const file of files:**
  - **Tries the following:**
    - Calls `fs.statSync(file, { bigint: true })` (as `stat`).
    - Calls `Number(stat.ctimeNs / 1_000_000n)` (as `ctimeMs`).
    - If `clock` and `ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = ctimeMs`.
    - Calls `stamps.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)])`.
    **On failure:**
      - Reads `continue;`.
- **For const bin of bins ?? []:**
  - If `bin.path` is missing or false, reads `continue;`.
  - **Tries the following:**
    - Calls `fs.statSync(bin.path, { bigint: true })` (as `stat`).
    - Calls `stamps.push([`bin:${bin.name}`, formatStamp(stat)])`.
    **On failure:**
      - Reads `continue;`.
- Returns `stamps`.

*Source: [shared.ts:120–147](../../../../../packages/vibestack/src/targets/shared.ts#L120-L147)*

### `computeOwnerFingerprint(ownerDir, files, tag, kind, mode)`

*Takes `ownerDir: string`, `files: readonly string[]`, `tag: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`; returns `string | undefined`.*

- Returns `undefined` if `files.length` is missing or false.
- Calls `createHash("sha256")` (as `hash`).
- Calls `hash.update(`${tag}\0${kind}\0${mode}\0`)`.
- **For const file of files:**
  - Calls `path.relative(ownerDir, file).replaceAll(path.sep, "/")` (as `rel`).
  - Calls `hash.update(rel)`.
  - Calls `hash.update("\0")`.
  - Calls `hash.update(fileDigest(file))`.
  - Calls `hash.update("\0")`.
- Returns the result of `hash.digest("hex")`.

*Source: [shared.ts:149–167](../../../../../packages/vibestack/src/targets/shared.ts#L149-L167)*

### `clearToolVersionCache()`

Calls `toolVersionCache.clear()`, then calls `toolVersionInFlight.clear()`.

*Source: [shared.ts:174–177](../../../../../packages/vibestack/src/targets/shared.ts#L174-L177)*

### `binaryStatKey(file)`

*Takes `file: string`; returns `string | undefined`.*

- **Tries the following:**
  - Calls `fs.realpathSync(file)` (as `real`).
  - Returns ``${real}|${formatStamp(fs.statSync(real, { bigint: true }))}``.
  **On failure:**
    - Returns `undefined`.

*Source: [shared.ts:179–186](../../../../../packages/vibestack/src/targets/shared.ts#L179-L186)*

### `toolVersionCacheFile(cwd)`

*Takes `cwd: string`; returns `string | undefined`.*

- Computes `dir` as `undefined`.
- Tries to updates `dir = fs.realpathSync(path.resolve(cwd))`; if that fails, returns `undefined`.
- Computes `markers` as `["vibestack.json", ".spec-cache", "Cargo.toml", "pyproject.toml", "foundry.toml", "…`.
- **For let cur = dir; ; cur = path.dirname(cur):**
  - **If** `fs.existsSync(path.join(cur, "vibestack.json"))`:
    - Tries to returns the result of `path.join(cacheDirectory(cur), "tool-versions.json")`; if that fails, returns the result of `path.join(cur, ".spec-cache", "tool-versions.json")`.
  - If `markers.some((m) => fs.existsSync(path.join(cur, m)))`, returns the result of `path.join(cur, ".spec-cache", "tool-versions.json")`.
  - Calls `path.dirname(cur)` (as `parent`).
  - If `parent` is `cur` or `fs.existsSync(path.join(cur, ".git"))`, reads `break;`.
- Returns the result of `path.join(dir, ".spec-cache", "tool-versions.json")`.

*Source: [shared.ts:188–207](../../../../../packages/vibestack/src/targets/shared.ts#L188-L207)*

### `readDiskToolVersions(cacheFile)`

*Takes `cacheFile: string`; returns `Record<string, string>`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(cacheFile, "utf8"))` (as `raw`).
  - Returns `raw.entries` if `raw?.version` is `TOOL_VERSION_CACHE_VERSION` and `raw.entries` and `raw.entries` is an object.
  **On failure:** handles it with ``.
- Returns `{}`.

*Source: [shared.ts:209–217](../../../../../packages/vibestack/src/targets/shared.ts#L209-L217)*

### `writeDiskToolVersion(cacheFile, key, version)`

*Takes `cacheFile: string`, `key: string`, `version: string`.*

- **Tries the following:**
  - Calls `readDiskToolVersions(cacheFile)` (as `entries`).
  - Returns if `entries[key]` is `version`.
  - Calls `Object.keys(entries)` (as `keys`).
  - If `keys.length` is at least `TOOL_VERSION_DISK_LIMIT`, reads `delete entries[keys[0]]`.
  - Updates `entries[key] = version`.
  - Calls `writeWhole(cacheFile, JSON.stringify({ version: TOOL_VERSION_CACHE_VERSION, entries }))`.
  **On failure:** handles it with ``.

*Source: [shared.ts:219–230](../../../../../packages/vibestack/src/targets/shared.ts#L219-L230)*

### `rustToolchainStamp(cwd, command, args)`

*Takes `cwd: string`, `command: string`, `args: readonly string[]`; returns `string`.*

- Computes `rustup` as `process.env.RUSTUP_HOME || path.join(os.homedir(), ".rustup")`.
- Computes `cargo` as `process.env.CARGO_HOME || path.join(os.homedir(), ".cargo")`.
- Computes `subcommand` as `command === "cargo" && args[0] && !args[0].startsWith("-") ? args[0] : undefined`.
- Computes `plugin` as `subcommand && findBinaryIn(`cargo-${subcommand}`, [path.join(cargo, "bin")])`.
- Computes `stamps` as `[ rustup, cargo, process.env.RUSTUP_TOOLCHAIN, process.env.RUSTC, subcommand === "k…`.
- Returns the result of `JSON.stringify(stamps)`.

*Source: [shared.ts:232–243](../../../../../packages/vibestack/src/targets/shared.ts#L232-L243)*

### `buildToolProbeKey(exe, args, cwd)`

*Takes `exe: string`, `args: readonly string[]`, `cwd: string`; returns `{ memKey: string; diskKey?: string; }`.*

- Calls `binaryStatKey(exe)` (as `exeStat`).
- Calls `path.resolve(cwd)` (as `resolvedCwd`).
- Calls `args.map((arg) => { if (!arg || arg.startsWith("-")) return arg; const abs = path.isAbs…` (as `argStamps`).
- Calls `path.basename(exe).replace(/\.exe$/i, "").toLowerCase()` (as `baseName`).
- Computes `context` as `/^(?:cargo(?:-.+)?|rustc|rustfmt|verus)$/.test(baseName) ? rustToolchainStamp(resol…`.
- Calls `createHash("sha256").update(JSON.stringify([exe, exeStat, argStamps, context, resolvedC…` (as `memKey`).
- Returns `{ memKey, diskKey: exeStat ? memKey : undefined }`.

*Source: [shared.ts:245–262](../../../../../packages/vibestack/src/targets/shared.ts#L245-L262)*

### `probeToolVersion(exe, args, cwd)`

*Takes `exe: string | undefined`, `args: string[]`, `cwd: string`; asynchronously returns `Promise<string | undefined>`.*

- Returns `undefined` if `exe` is missing or false.
- Calls `buildToolProbeKey(exe, args, cwd)` (as `{ memKey, diskKey }`).
- If `toolVersionCache` already contains `memKey`, returns the result of `toolVersionCache.get(memKey)`.
- Computes `cacheFile` as `diskKey ? toolVersionCacheFile(cwd) : undefined`.
- **If** `cacheFile` and `diskKey`:
  - Computes `persisted` as `readDiskToolVersions(cacheFile)[diskKey]`.
  - **If** `persisted` is a string:
    - Saves `memKey` in `toolVersionCache`.
    - Returns `persisted`.
- Calls `toolVersionInFlight.get(memKey)` (as `pending`).
- Returns `pending` if `pending`.
- Calls `(async () => { try { const r = await exec(exe, args, cwd); const version = r.status ===…` (as `task`).
- Saves `memKey` in `toolVersionInFlight`.
- Returns `task`.

*Source: [shared.ts:264–299](../../../../../packages/vibestack/src/targets/shared.ts#L264-L299)*

### `resolveCargoWorkspaceRoot(cwd)`

*Takes `cwd: string`; returns `string`.*

- Calls `path.resolve(cwd)` (as `start`).
- Computes `nearestManifest` as `undefined`.
- **For let cur = start; ; cur = path.dirname(cur):**
  - Calls `path.join(cur, "Cargo.toml")` (as `manifestPath`).
  - **If** `fs.existsSync(manifestPath)`:
    - Updates `nearestManifest ??= cur`.
    - Tries to returns `cur` if `/^\s*\[workspace\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, handles it with ``.
  - Calls `path.dirname(cur)` (as `parent`).
  - If `parent` is `cur` or `fs.existsSync(path.join(cur, ".git"))`, reads `break;`.
- Returns `nearestManifest ?? start`.

*Source: [shared.ts:303–318](../../../../../packages/vibestack/src/targets/shared.ts#L303-L318)*

### `withCargoLock(cwd, fn)`

*Takes `cwd: string`, `fn: () => Promise<T>`; asynchronously returns `Promise<T>`.*

- Computes `lockKey` as `process.env.CARGO_TARGET_DIR ? path.resolve(cwd, process.env.CARGO_TARGET_DIR) : re…`.
- Computes `prior` as `cargoLocks.get(lockKey) ?? Promise.resolve()`.
- Computes `release` as `undefined`.
- Computes `current` as `new Promise<void>((resolve) => { release = resolve; })`.
- Calls `prior.then(() => current, () => current)` (as `tail`).
- Saves `lockKey` in `cargoLocks`.
- Awaits `prior.catch(() => {})`.
- **Runs with guaranteed cleanup:**
  - Returns the result of `fn()`.
  **Always afterwards:**
    - Calls `release()`.
    - If `cargoLocks.get(lockKey)` is `tail`, removes `lockKey` from `cargoLocks`.

*Source: [shared.ts:320–336](../../../../../packages/vibestack/src/targets/shared.ts#L320-L336)*

### `isCargoNetworkFailure(output)`

*Takes `output: string`; returns `boolean`.*

Returns the result of `/failed to download|could not connect|network|failed to get `|spurious network|failed t…`.

*Source: [shared.ts:338–340](../../../../../packages/vibestack/src/targets/shared.ts#L338-L340)*

### `withSccacheEnv(env?)`

*Takes `env: NodeJS.ProcessEnv`.*

Returns `env` if `process.env.RUSTC_WRAPPER` or `env?.RUSTC_WRAPPER`, calls `findBinaryIn("sccache", [path.join(os.homedir(), ".cargo", "bin")])` (as `sccache`), returns `env` if `sccache` is missing or false, and returns `{ ...env, RUSTC_WRAPPER: sccache }`.

*Source: [shared.ts:342–347](../../../../../packages/vibestack/src/targets/shared.ts#L342-L347)*

### `runCargoCommand(args, cwd, env?, cancellation?)`

*Takes `args: string[]`, `cwd: string`, `env: NodeJS.ProcessEnv`, `cancellation: AbortSignal`; asynchronously returns `Promise<{ ok: boolean; output: string; }>`.*

Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])` (as `cargoExe`), returns `{ ok: false, output: "cargo is not installed or not on PATH" }` if `cargoExe` is missing or false, and returns the result of `withCargoLock(cwd, async () => { const mergedEnv = withSccacheEnv(env); const runEnv = …`.

*Source: [shared.ts:349–371](../../../../../packages/vibestack/src/targets/shared.ts#L349-L371)*

### `tokenizeSimpleCommand(command)`

*Takes `command: string`; returns `string[] | undefined`.*

- Calls `command.trim()` (as `trimmed`).
- Returns `undefined` if `trimmed` is missing or false or `/[;&|<>()$`\r\n]/.test(trimmed)`.
- Computes `tokens` as `[]`.
- Computes `cur` as `""`.
- Computes `quote` as `undefined`.
- **For let i = 0; i < trimmed.length; i++:**
  - Computes `ch` as `trimmed[i]`.
  - **If** `quote`:
    - **If** `ch` is `quote`:
      - Updates `quote = undefined`.
    - **Otherwise:**
      - **If** `ch` is "\\" and `quote` is '"' and `i + 1` is below `trimmed.length`:
        - Updates `cur += trimmed[++i]`.
      - **Otherwise:**
        - Updates `cur += ch`.
  - **Otherwise:**
    - **If** `ch` is '"' or `ch` is "'":
      - Updates `quote = ch`.
    - **Otherwise:**
      - **If** `/\s/.test(ch)`:
        - **If** `cur`:
          - Calls `tokens.push(cur)`.
          - Updates `cur = ""`.
      - **Otherwise:**
        - Updates `cur += ch`.
- Returns `undefined` if `quote`.
- If `cur`, calls `tokens.push(cur)`.
- Returns `tokens`.

*Source: [shared.ts:387–410](../../../../../packages/vibestack/src/targets/shared.ts#L387-L410)*

### `parseCargoRunCommand(command)`

*Takes `command: string`; returns `ParsedCargoRunCommand | undefined`.*

- Calls `tokenizeSimpleCommand(command)` (as `tokens`).
- Returns `undefined` if `tokens` is missing or false or `tokens.length` is below `3` or `tokens[0]` is not "cargo" or `tokens[1]` is not "run".
- Calls `tokens.indexOf("--", 2)` (as `sep`).
- Computes `cargoFlags` as `sep >= 0 ? tokens.slice(2, sep) : tokens.slice(2)`.
- Computes `binArgs` as `sep >= 0 ? tokens.slice(sep + 1) : []`.
- Computes `binName` as `undefined`.
- Computes `release` as `false`.
- Computes `profile` as `undefined`.
- Computes `target` as `undefined`.
- Computes `targetDir` as `undefined`.
- Computes `manifestPath` as `undefined`.
- Computes `buildArgs` as `[]`.
- **For let i = 0; i < cargoFlags.length; i++:**
  - Computes `tok` as `cargoFlags[i]`.
  - **If** `CARGO_BOOL_FLAGS` already contains `tok`:
    - If `tok` is "--release", updates `release = true`.
    - If `tok` is not "-q" and `tok` is not "--quiet", calls `buildArgs.push(tok)`.
    - Reads `continue;`.
  - Calls `tok.indexOf("=")` (as `eq`).
  - Computes `flag` as `eq >= 0 ? tok.slice(0, eq) : tok`.
  - Returns `undefined` if `CARGO_VALUE_FLAGS` does not contain `flag`.
  - Computes `value` as `eq >= 0 ? tok.slice(eq + 1) : cargoFlags[++i]`.
  - Returns `undefined` if `value` is missing or false.
  - **If** `flag` is "--bin":
    - Updates `binName = value`.
  - **Otherwise:**
    - **If** `flag` is "--profile":
      - Updates `profile = value`.
    - **Otherwise:**
      - **If** `flag` is "--target":
        - Updates `target = value`.
      - **Otherwise:**
        - **If** `flag` is "--target-dir":
          - Updates `targetDir = value`.
        - **Otherwise:**
          - If `flag` is "--manifest-path", updates `manifestPath = value`.
  - Calls `buildArgs.push(flag, value)`.
- Returns `undefined` if `binName` is missing or false.
- Returns `{ binName, buildArgs, binArgs, release, ...(profile ? { profile } : {}), ...(target ? { t…`.

*Source: [shared.ts:412–458](../../../../../packages/vibestack/src/targets/shared.ts#L412-L458)*

### `resolveCargoTargetExecutable(parsed, cwd, env)`

*Takes `parsed: ParsedCargoRunCommand`, `cwd: string`, `env: NodeJS.ProcessEnv`; returns `string`.*

Computes `baseDir` as `parsed.manifestPath ? path.dirname(path.resolve(cwd, parsed.manifestPath)) : cwd`, computes `targetDir` as `parsed.targetDir ? path.resolve(cwd, parsed.targetDir) : env.CARGO_TARGET_DIR ? pat…`, computes `profileDir` as `parsed.profile ?? (parsed.release ? "release" : "debug")`, and returns `parsed.target ? path.join(targetDir, parsed.target, profileDir, `${parsed.binName}${EXE_S…`.

*Source: [shared.ts:460–475](../../../../../packages/vibestack/src/targets/shared.ts#L460-L475)*

### `shellQuoteArg(arg)`

*Takes `arg: string`; returns `string`.*

Returns `/[\s"]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg` if `process.platform` is "win32", then returns `/[^A-Za-z0-9_@%+=:,./-]/.test(arg) ? `'${arg.replaceAll("'", "'\\''")}'` : arg`.

*Source: [shared.ts:477–482](../../../../../packages/vibestack/src/targets/shared.ts#L477-L482)*

### `resolveDirectCargoCommand(command, cwd, env)`

*Takes `command: string`, `cwd: string`, `env: NodeJS.ProcessEnv`; asynchronously returns `Promise<string | undefined>`.*

- Calls `parseCargoRunCommand(command)` (as `parsed`).
- Returns `undefined` if `parsed` is missing or false.
- Calls `findBinaryIn("cargo", [path.join(os.homedir(), ".cargo", "bin")])` (as `cargoExe`).
- Returns `undefined` if `cargoExe` is missing or false.
- Computes `buildArgs` as `["build", "--message-format=json-render-diagnostics", ...parsed.buildArgs]`.
- Awaits `withCargoLock(cwd, async () => { const first = await exec(cargoExe, buildArgs, cwd, env…` (as `built`).
- Returns `undefined` if `built.status` is not `0` or `built.stopped`.
- Computes `executable` as `undefined`.
- **For const line of built.stdout.split(/\r?\n/):**
  - If `!line.startsWith("{")`, reads `continue;`.
  - **Tries the following:**
    - Calls `JSON.parse(line)` (as `msg`).
    - If `msg.reason` is "compiler-artifact" and `msg.target?.name` is `parsed.binName` and `msg.target?.kind?.includes("bin")` and `typeof msg.executable` is `…`, updates `executable = msg.executable`.
    **On failure:** handles it with ``.
- Computes `candidate` as `executable ?? resolveCargoTargetExecutable(parsed, cwd, env)`.
- Returns `undefined` if `!fs.existsSync(candidate)`.
- Returns the result of `[shellQuoteArg(candidate), ...parsed.binArgs.map(shellQuoteArg)].join(" ")`.

*Source: [shared.ts:484–517](../../../../../packages/vibestack/src/targets/shared.ts#L484-L517)*

### `finishVerifyOutcome(ok, output, okSummary, failSummary, onSuccess?)`

*Takes `ok: boolean`, `output: string`, `okSummary: string`, `failSummary: string`, `onSuccess: () => void`; returns `{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }`.*

If `ok`, calls `onSuccess?.()`, then returns `{ ok, summary: ok ? okSummary : failSummary, detail: ok ? "" : output, cacheable: ok, }`.

*Source: [shared.ts:519–533](../../../../../packages/vibestack/src/targets/shared.ts#L519-L533)*

### `runVerifyTool(exe, args, cwd, okSummary, failSummary, cancellation?, onSuccess?)`

*Takes `exe: string`, `args: string[]`, `cwd: string`, `okSummary: string`, `failSummary: string`, `cancellation: AbortSignal`, `onSuccess: () => void`; asynchronously returns `Promise<{ readonly ok: boolean; readonly summary: string; readonly detail: string; readonly cacheable: boolean; }>`.*

Awaits `exec(exe, args, cwd, process.env, undefined, cancellation)` (as `r`), calls ``${r.stdout}\n${r.stderr}`.trim()` (as `out`), and returns the result of `finishVerifyOutcome(r.status === 0 && !r.stopped, out, okSummary, failSummary, onSucces…`.

*Source: [shared.ts:535–547](../../../../../packages/vibestack/src/targets/shared.ts#L535-L547)*
