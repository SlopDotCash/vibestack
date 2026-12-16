# rust.ts

*Source: [packages/vibestack/src/targets/rust.ts](../../../../../packages/vibestack/src/targets/rust.ts) · TypeScript · rev `dcd1f5c6868d`*

## Types & Contracts

- **`KaniInvocation`** *(interface)* — readonly `args: string[]`, readonly `label: string` · [rust.ts:591–594](../../../../../packages/vibestack/src/targets/rust.ts#L591-L594)

## Behavior

### `isRustFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.endsWith(".rs") || RUST_CONFIG_FILES.has(name)`.

*Source: [rust.ts:95](../../../../../packages/vibestack/src/targets/rust.ts#L95)*

### `isRustTestFile(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns `/(?:^|\/)tests\/.*\.rs$/.test(relPosixPath) || /_test\.rs$/.test(relPosixPath)`.

*Source: [rust.ts:97–99](../../../../../packages/vibestack/src/targets/rust.ts#L97-L99)*

### `cargoExtraDirs()`

*Returns `string[]`.*

Returns `[path.join(process.env.CARGO_HOME || path.join(os.homedir(), ".cargo"), "bin"), path.join…`.

*Source: [rust.ts:101–103](../../../../../packages/vibestack/src/targets/rust.ts#L101-L103)*

### `findRustBin(name)`

*Takes `name` (`string`); returns `string | undefined`.*

Returns the result of `findBinaryIn(name, cargoExtraDirs())`.

*Source: [rust.ts:105–107](../../../../../packages/vibestack/src/targets/rust.ts#L105-L107)*

### `resolveUserCargoFmtArgs(ownerDir, ownerManifest)`

*Takes `ownerDir` (`string`) and `ownerManifest` (`string`); returns `string[] | undefined`.*

- Returns `["fmt", "--manifest-path", ownerManifest, "--", "--check"]` if `!isWorkspaceManifest(ownerManifest)`.
- Calls `path.resolve(ownerDir, "gen")` (as `genDir`).
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)` (as `members`).
- Returns `["fmt", "--all", "--", "--check"]` if `members` is empty.
- Sets `userMembers` to `new Set(members.filter((d) => path.resolve(d) !== genDir))`.
- If `readRawCargoPackageName(ownerManifest)`, calls `userMembers.add(path.resolve(ownerDir))`.
- Returns `undefined` if `userMembers.size` is `0`.
- Calls `[...userMembers] .map((d) => readRawCargoPackageName(path.join(d, "Cargo.toml"))) .filt…` (as `pkgs`).
- Returns `["fmt", "--all", "--", "--check"]` if `pkgs` is empty.
- Returns `["fmt", "--check", ...pkgs.flatMap((pkg) => ["-p", pkg])]`.

*Source: [rust.ts:111–128](../../../../../packages/vibestack/src/targets/rust.ts#L111-L128)*

### `ensureClippyConfDir(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Sets `userContent` to `""`.
- **For each `name` in `["clippy.toml", ".clippy.toml"]`:**
  - Calls `path.join(ownerDir, name)` (as `candidate`).
  - **If** `fs.existsSync(candidate)`:
    - Tries to updates `userContent = fs.readFileSync(candidate, "utf8")`; if that fails, returns `undefined`.
    - Exits the loop.
- **For each `key` in `CLIPPY_TEST_ALLOW_KEYS`:**
  - Returns `undefined` if `new RegExp(`^\\s*${key}\\s*=\\s*false\\b`, "m").test(userContent)`.
- Calls `CLIPPY_TEST_ALLOW_KEYS .filter((key) => !new RegExp(`^\\s*${key}\\s*=`, "m").test(userC…` (as `missingLines`).
- If `!/^\s*too-many-lines-threshold\s*=/m.test(userContent)`, appends ``too-many-lines-threshold = ${CLIPPY_MAX_LINES_THRESHOLD}`` to `missingLines`.
- Sets `merged` to `userContent ? `${userContent.trimEnd()}\n${missingLines.length ? `${missingLines.jo…`.
- Calls `path.join(cacheDirectory(root), "clippy", digest(merged))` (as `confDir`).
- Calls `path.join(confDir, "clippy.toml")` (as `confFile`).
- Sets `existing` to `fs.readFileSync(confFile, "utf8")` when `fs.existsSync(confFile)`, otherwise `undefined`.
- If `existing` is not `merged`, calls `writeWhole(confFile, merged)`.
- Returns `confDir`.

*Source: [rust.ts:130–162](../../../../../packages/vibestack/src/targets/rust.ts#L130-L162)*

### `workspaceHasDoctests(ownerDir, files?)`

*Takes `ownerDir` (`string`) and optional `files` (`string[]`); returns `boolean`.*

- Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- **For each `file` in `files`:**
  - If `file` does not end with `".rs"`, skips to the next iteration.
  - Calls `path.resolve(file)` (as `abs`).
  - If `abs` starts with `genPrefix`, skips to the next iteration.
  - Calls `path.relative(ownerDir, abs).replaceAll(path.sep, "/")` (as `rel`).
  - If `isRustTestFile(rel)`, skips to the next iteration.
  - Tries to returns `true` if `/^\s*\/\/[/!]\s*```/m.test(fs.readFileSync(abs, "utf8"))`; if that fails, skips to the next iteration.
- Returns `false`.

*Source: [rust.ts:164–179](../../../../../packages/vibestack/src/targets/rust.ts#L164-L179)*

### `packageHasLibTarget(pkgDir)`

*Takes `pkgDir` (`string`); returns `boolean`.*

- Returns `true` if `fs.existsSync(path.join(pkgDir, "src", "lib.rs"))`.
- Calls `path.join(pkgDir, "Cargo.toml")` (as `manifestPath`).
- Returns `false` if `!fs.existsSync(manifestPath)`.
- Tries to returns the result of `/^\s*\[lib\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, returns `false`.

*Source: [rust.ts:181–190](../../../../../packages/vibestack/src/targets/rust.ts#L181-L190)*

### `hasRustLibTarget(ownerDir, ownerManifest, hasOwner, hasGen)`

*Takes `ownerDir` (`string`), `ownerManifest` (`string`), `hasOwner` (`boolean`), and `hasGen` (`boolean`); returns `boolean`.*

- Returns `hasGen && packageHasLibTarget(path.join(ownerDir, "gen"))` if `hasOwner` is missing or false.
- Returns `true` if `packageHasLibTarget(ownerDir)`.
- Returns `false` if `!isWorkspaceManifest(ownerManifest)`.
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)` (as `members`).
- Returns the result of `members.some((memberDir) => packageHasLibTarget(memberDir))`.

*Source: [rust.ts:192–198](../../../../../packages/vibestack/src/targets/rust.ts#L192-L198)*

### `collectRustFiles(dir, kind, cwd?)`

*Takes `dir` (`string`), `kind` (`"types" | "tests" | "driver" | "explore"`), and optional `cwd` (`string`); returns `{ files: string[]; code: Set<string>; extraFiles: string[]; environment: string; unresolved: string | undefined; }`.*

- Sets `keep` to `(file: string) => { if (kind === "types" || kind === "tests") return true; const re…`.
- Sets `unresolved` to `undefined`.
- Calls `collectOwnerFiles(dir, SKIP_DIRS, isRustFile, [], (file) => { if (keep(file)) unresolve…` (as `sources`).
- Sets `collected` to `new Set(sources)`.
- Sets `assets` to `new Set<string>()`.
- Sets `code` to `new Set(sources.filter((file) => file.endsWith(".rs")))`.
- **For each `file` in `code`:**
  - Calls `rustSourceInputs(file)` (as `{ includes, dynamic }`).
  - **For each `include` in `includes`:**
    - Calls `resolveRustInclude(dir, file, include)` (as `asset`).
    - **If** `asset` is missing or false:
      - Updates `unresolved ??= `cannot safely track a Rust include in ${path.relative(dir,…`.
    - **Otherwise:**
      - Calls `assets.add(asset)`.
      - Calls `collected.add(asset)`.
      - If `include?.source`, calls `code.add(asset)`.
  - If `dynamic`, updates `unresolved ??= `untracked Rust ${dynamic} input in ${path.relative(dir, fi…`.
- Sets `checkCargoConfig` to `(baseDir: string) => { for (const rel of [".cargo/config.toml", ".cargo/config"]) {…`.
- Calls `checkCargoConfig(dir)`.
- Calls `path.join(dir, "Cargo.toml")` (as `manifestPath`).
- **If** `fs.existsSync(manifestPath)` and `isWorkspaceManifest(manifestPath)`:
  - **For each `memberDir` in `parseWorkspaceMemberDirs(dir, manifestPath)`:**
    - Calls `checkCargoConfig(memberDir)`.
- **For each `file` in `collected`:**
  - If `code` does not contain `file`, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustSettingsFiles(cwd, kind === "tests")` (as `settings`).
- **For each `file` in `settings`:**
  - If `collected` does not contain `file` and `/^config(?:\.toml)?$/.test(path.basename(file))`, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustEnvironment(settings, kind === "tests")` (as `environment`).
- Returns `{ files: [...collected].sort((a, b) => a.localeCompare(b)), code, extraFiles: [...assets]…`.

*Source: [rust.ts:200–249](../../../../../packages/vibestack/src/targets/rust.ts#L200-L249)*

### `rustEnvironment(files, tests)`

*Takes `files` (`readonly string[]`) and `tests` (`boolean`); returns `string`.*

Calls `files.map((file) => [path.basename(file), fileDigestIfExists(file)])` (as `settings`), then returns the result of `digest(JSON.stringify([targetEnvironment("rust", tests), settings]))`.

*Source: [rust.ts:251–254](../../../../../packages/vibestack/src/targets/rust.ts#L251-L254)*

### `rustFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

- Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Calls `collectRustFiles(ownerDir, "tests")` (as `{ files: allFiles, environment }`).
- Sets `nonGen` to `[]`.
- Sets `genFiles` to `[]`.
- **For each `file` in `allFiles`:**
  - **If** `path.resolve(file).startsWith(genPrefix)`:
    - Appends `file` to `genFiles`.
  - **Otherwise:**
    - Appends `file` to `nonGen`.
- Calls `RUST_BINS.map((name) => ({ name, path: findRustBin(name) }))` (as `bins`).
- Returns `[ ["env:rust", environment], ...computeOwnerFastStamps(root, nonGen, clock, bins), ...com…`.

*Source: [rust.ts:256–271](../../../../../packages/vibestack/src/targets/rust.ts#L256-L271)*

### `rustInputs(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `{ key: string | undefined; files: string[]; code: Set<string>; extraFiles: string[]; unresolved: string | undefined; }`.*

Calls `collectRustFiles(ownerDir, kind)` (as `{ files, code, extraFiles, environment,…`), sets `key` to `undefined` when `unresolved`, otherwise `computeOwnerFingerprint(ownerDir, files, `rust-v6:${enviro…`, and returns `{ key, files, code, extraFiles, unresolved }`.

*Source: [rust.ts:273–277](../../../../../packages/vibestack/src/targets/rust.ts#L273-L277)*

### `rustExploreFingerprint(ownerDir, mode)`

*Takes `ownerDir` (`string`) and `mode` (`TestProfile`); returns `string | undefined`.*

Calls `collectRustFiles(ownerDir, "explore")` (as `{ files, environment, unresolved }`), then returns `unresolved ? undefined : computeOwnerFingerprint(ownerDir, files, `rust-explore-v1:${envi…`.

*Source: [rust.ts:279–282](../../../../../packages/vibestack/src/targets/rust.ts#L279-L282)*

### `rustOutcome(result, inputs, identified)`

*Takes `result` (`StageOutcome`), `inputs` (`ReturnType<typeof rustInputs>`), and `identified` (`boolean`); returns `StageOutcome`.*

Returns `result` if `result.ok` is missing or false, sets `reason` to `inputs.unresolved ?? (!identified ? "tool version unavailable" : undefined)`, and returns `{ ...result, extraFiles: inputs.extraFiles, cacheable: Boolean(result.cacheable && inputs…`.

*Source: [rust.ts:284–293](../../../../../packages/vibestack/src/targets/rust.ts#L284-L293)*

### `wireJsonLine(value)`

*Takes `value`; returns `string`.*

Returns the result of `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [rust.ts:295–297](../../../../../packages/vibestack/src/targets/rust.ts#L295-L297)*

### `toolVersion(cmd, args, cwd)`

*Takes `cmd` (`string`), `args` (`string[]`), and `cwd` (`string`); returns `Promise<string | undefined>`.*

Returns the result of `probeToolVersion(findRustBin(cmd), args, cwd)`.

*Source: [rust.ts:299–301](../../../../../packages/vibestack/src/targets/rust.ts#L299-L301)*

### `fingerprintRust(ownerDir, stage?)`

*Takes `ownerDir` (`string`) and optional `stage` (`"types" | "tests" | "kani" | "verus"`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets `cwd` to `ownerDir` when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Sets `auditBin` to `!stage && findRustBin("cargo-audit")`.
- Sets `denyBin` to `!stage && findRustBin("cargo-deny")`.
- Sets `types` to `!stage || stage === "types"`.
- Runs `toolVersion("rustc", ["--version"], cwd)` and `toolVersion("cargo", ["--version"], cwd)` and `types ? toolVersion("cargo", ["clippy", "--version"], cwd) …` and `types ? toolVersion("rustfmt", ["--version"], cwd) : undefi…` and `(!stage || stage === "tests") && findRustBin("cargo-nextest…` and `(!stage || stage === "kani") && findRustBin("cargo-kani") ?…` and `!stage || stage === "verus" ? toolVersion("verus", ["--vers…` and `auditBin ? probeToolVersion(auditBin, ["audit", "--version"…` and `denyBin ? probeToolVersion(denyBin, ["deny", "--version"], …` concurrently (as `[rustcVer, cargoVer, clippyVer, rustfmt…`).
- Sets `extra` to `{}`.
- If `cargoVer`, updates `extra.cargo = cargoVer`.
- If `clippyVer`, updates `extra.clippy = clippyVer`.
- If `rustfmtVer`, updates `extra.rustfmt = rustfmtVer`.
- If `nextestVer`, updates `extra.nextest = nextestVer`.
- If `kaniVer`, updates `extra.kani = kaniVer`.
- If `verusVer`, updates `extra.verus = verusVer`.
- If `auditVer`, updates `extra.audit = auditVer`.
- If `denyVer`, updates `extra.deny = denyVer`.
- Returns `{ id: "rust", version: rustcVer || "unknown", extra, }`.

*Source: [rust.ts:303–333](../../../../../packages/vibestack/src/targets/rust.ts#L303-L333)*

### `resolveRustReplayArgs(ownerDir, frozen)`

*Takes `ownerDir` (`string`) and `frozen` (`boolean`); returns `string[] | undefined`.*

Calls `resolveRustManifests(ownerDir)` (as `{ ownerManifest, genManifest, hasOwner,…`), returns `undefined` if `hasGen` is missing or false, sets `pkg` to `hasOwner && isGenInWorkspace(ownerDir, ownerManifest) && readRawCargoPackageName(ge…`, and returns `["test", ...(frozen ? ["--locked"] : []), ...(pkg ? ["-p", pkg] : ["--manifest-path", gen…`.

*Source: [rust.ts:335–341](../../../../../packages/vibestack/src/targets/rust.ts#L335-L341)*

### `runRustReplayItems(items)`

*Takes `items` (`readonly ReplayItem[]`).*

- Returns if `items` is empty.
- Sets `first` to `items[0]!.req`.
- Calls `resolveRustReplayArgs(first.ownerDir, Boolean(first.frozen))` (as `resolved`).
- **If** `resolved` is missing or false:
  - Calls `path.join(first.ownerDir, "gen", "Cargo.toml")` (as `missing`).
  - **For each `item` in `items`:**
    - Calls `item.resolve({ ok: false, summary: `no generated Rust crate found at ${missing}` })`.
  - Returns.
- Calls `path.join(cacheDirectory(first.root), `replay-rust-${randomUUID()}.jsonl`)` (as `tracePath`).
- Calls `writeWhole(tracePath, items.map((item) => item.traceContent).join(""))`.
- Awaits `runCargoCommand(resolved, first.ownerDir, { VIBESTACK_REPLAY_TRACES: tracePath, VIBESTA…` (as `r`).
- Calls `items.reduce((total, item) => total + item.req.traces.length, 0)` (as `expected`).
- Calls `/^VibeStack replayed (\d+) traces$/m.exec(r.output)` (as `replayed`).
- **If** `r.ok` and `!/test result: ok\. 1 passed; 0 failed/.test(stripVTControlCharacters(r.output))` or `Number(replayed?.[1])` is not `expected`:
  - **For each `item` in `items`:**
    - Calls `item.resolve({ ok: false, summary: `cargo did not confirm execution of all ${expected} …`.
  - Returns.
- **If** `r.ok`:
  - **For each `item` in `items`:**
    - If `item.kept`, calls `store(item.req.memory, item.kept, true)`.
    - Calls `item.resolve({ ok: true, summary: item.okSummary, cacheable: Boolean(item.kept) })`.
  - Returns.
- **If** `items.length` is `1`:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Rust core disagreed with Quint on ${…`.
  - Returns.
- Calls `Math.floor(items.length / 2)` (as `mid`).
- Awaits `runRustReplayItems(items.slice(0, mid))`.
- Awaits `runRustReplayItems(items.slice(mid))`.

*Source: [rust.ts:343–390](../../../../../packages/vibestack/src/targets/rust.ts#L343-L390)*

### `rustReplayInputs(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<{ inputs: string; rustc: string; cargo: string; } | undefined>`.*

- Calls `path.join(ownerDir, "gen")` (as `gen`).
- Calls `collectRustFiles(gen, "tests", ownerDir)` (as `{ files, environment, unresolved }`).
- Returns `undefined` if `unresolved`.
- **For each `file` in `["Cargo.toml", "Cargo.lock", ".cargo/config", ".cargo/confi…`:**
  - Calls `path.join(ownerDir, file)` (as `candidate`).
  - If `!fs.existsSync(candidate)`, skips to the next iteration.
  - Returns `undefined` if `untrackedRustInput(ownerDir, candidate, true)`.
  - Appends `candidate` to `files`.
- Calls `computeOwnerFingerprint(ownerDir, files, `rust-replay-v3:${environment}`, "tests", "nor…` (as `inputs`).
- Runs `["rustc", "cargo"].map((cmd) => toolVersion(cmd, ["--versio…` concurrently (as `[rustc, cargo]`).
- Returns `inputs && rustc && cargo ? { inputs, rustc, cargo } : undefined`.

*Source: [rust.ts:392–405](../../../../../packages/vibestack/src/targets/rust.ts#L392-L405)*

### `prepareRustReplayItem(req, batch)`

*Takes `req` (`ReplayRequest`) and `batch` (`Map<string, ReturnType<typeof rustReplayInputs>>`); asynchronously returns `Promise<PreparedReplay>`.*

- Calls `missingReplayEvidence(req)` (as `missing`).
- Returns `{ immediate: missing }` if `missing`.
- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")` (as `manifest`).
- Returns `{ immediate: { ok: false, summary: `no generated Rust crate found at ${manifest}` } }` if `!fs.existsSync(manifest)`.
- Calls `req.traces.map((trace) => wireJsonLine({ module: req.spec.name, trace }))` (as `lines`).
- Sets `traceContent` to ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)` (as `traceHash`).
- Calls `path.resolve(req.ownerDir)` (as `dir`).
- Sets `pending` to `batch.get(dir) ?? rustReplayInputs(dir)`.
- Saves `dir` in `batch`.
- Sets `genInputs` to `pending`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Sets `kept` to `genInputs ? await entry(req.root, "action", `rust-replay:${relOwner}:${req.spec.nam…`.
- Sets `okSummary` to ``generated Rust agrees with Quint on ${req.traces.length} traces${req.wireRoundtrip…`.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Returns `{ traceContent, kept, okSummary }`.

*Source: [rust.ts:407–436](../../../../../packages/vibestack/src/targets/rust.ts#L407-L436)*

### `replayRustBatch(reqs)`

*Takes `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

Sets `batch` to `new Map<string, ReturnType<typeof rustReplayInputs>>()`, then returns the result of `runGroupedReplayBatch(reqs, (req) => prepareRustReplayItem(req, batch), runRustReplayIt…`.

*Source: [rust.ts:438–441](../../../../../packages/vibestack/src/targets/rust.ts#L438-L441)*

### `replayRustOwner(req)`

*Takes `req` (`ReplayRequest`); returns `Promise<StageOutcome>`.*

Returns `new Promise((resolve, reject) => { pendingReplays.push({ req, resolve, reject }); if (pen…`.

*Source: [rust.ts:445–457](../../../../../packages/vibestack/src/targets/rust.ts#L445-L457)*

### `resolveRustManifests(ownerDir)`

*Takes `ownerDir` (`string`); returns `{ ownerManifest: any; genManifest: any; hasOwner: any; hasGen: any; }`.*

Calls `path.join(ownerDir, "Cargo.toml")` (as `ownerManifest`), calls `path.join(ownerDir, "gen", "Cargo.toml")` (as `genManifest`), and returns `{ ownerManifest, genManifest, hasOwner: fs.existsSync(ownerManifest), hasGen: fs.existsSy…`.

*Source: [rust.ts:459–468](../../../../../packages/vibestack/src/targets/rust.ts#L459-L468)*

### `runStrictCargoClippy(opts)`

*Takes `opts` (`{ readonly targetFlags: readonly string[]; readonly ownerDi…`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets `clippyEnv` to `{ CLIPPY_CONF_DIR: opts.clippyConfDir }` when `opts.clippyConfDir`, otherwise `undefined`.
- **If** `opts.clippyConfDir`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--all-targets", "--", ...STRICT_CLIPP…` (as `single`).
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--all-targets)`, detai…` if `single.ok` is missing or false.
- **Otherwise:**
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--bins", "--", ...STRICT_CLI…` (as `strictClippy`).
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib --bins)`, detail…` if `strictClippy.ok` is missing or false.
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--tests", "--", ...STRICT_CLIPPY_TEST…` (as `testsClippy`).
  - Returns `{ ok: false, summary: `${opts.testSubject} failed cargo clippy (--tests)`, detail: testsC…` if `testsClippy.ok` is missing or false.
- **If** `opts.denyLibPrint`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--", ...STRICT_CLIPPY_FLAGS,…` (as `libPrint`).
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib print bans)`, de…` if `libPrint.ok` is missing or false.
- Returns `undefined`.

*Source: [rust.ts:470–542](../../../../../packages/vibestack/src/targets/rust.ts#L470-L542)*

### `resolveVerusTargetFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Calls `path.join(ownerDir, "Cargo.toml")` (as `ownerManifest`).
- Sets `pickRoot` to `(dir: string): string | undefined => { const libRs = path.join(dir, "src", "lib.rs"…`.
- **If** `fs.existsSync(ownerManifest)` and `isWorkspaceManifest(ownerManifest)`:
  - Calls `path.resolve(ownerDir, "gen")` (as `genDir`).
  - Sets `targets` to `[]`.
  - **For each `memberDir` in `new Set([path.resolve(ownerDir), ...parseWorkspaceMemberDir…`:**
    - If `path.resolve(memberDir)` is `genDir`, skips to the next iteration.
    - Calls `pickRoot(memberDir)` (as `rootFile`).
    - If `rootFile`, appends `rootFile` to `targets`.
  - Returns `targets` if `targets` is non-empty.
- Calls `pickRoot(ownerDir)` (as `single`).
- Returns `single ? [single] : []`.

*Source: [rust.ts:544–565](../../../../../packages/vibestack/src/targets/rust.ts#L544-L565)*

### `dirHasKaniHarnesses(dir, excludedAbsDirs?)`

*Takes `dir` (`string`) and optional `excludedAbsDirs` (`ReadonlySet<string>`); returns `boolean`.*

- Returns `false` if `!fs.existsSync(dir)`.
- Calls `path.resolve(dir)` (as `resolvedDir`).
- **For each `rel` in `collectOwnerFiles(resolvedDir, SKIP_DIRS, (name) => name.en…`:**
  - Calls `path.resolve(resolvedDir, rel)` (as `abs`).
  - Sets `excluded` to `false`.
  - **For each `ex` in `excludedAbsDirs`:**
    - **If** `abs` is `ex` or `abs` starts with ``${ex}${path.sep}``:
      - Updates `excluded = true`.
      - Exits the loop.
  - If `excluded`, skips to the next iteration.
  - Tries to returns `true` if `KANI_HARNESS_RE.test(fs.readFileSync(abs, "utf8"))`; if that fails, skips to the next iteration.
- Returns `false`.

*Source: [rust.ts:569–589](../../../../../packages/vibestack/src/targets/rust.ts#L569-L589)*

### `resolveKaniTargetInvocations(ownerDir)`

*Takes `ownerDir` (`string`); returns `KaniInvocation[]`.*

- Calls `resolveRustManifests(ownerDir)` (as `{ ownerManifest, genManifest, hasOwner,…`).
- Calls `path.resolve(ownerDir, "gen")` (as `genDir`).
- Sets `invocations` to `[]`.
- **If** `hasOwner` and `isWorkspaceManifest(ownerManifest)`:
  - Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)` (as `memberDirs`).
  - Sets `excludedForRoot` to `new Set<string>([genDir, ...memberDirs.map((d) => path.resolve(d))])`.
  - Sets `workspacePkgs` to `[]`.
  - Sets `seenPkgs` to `new Set<string>()`.
  - Sets `addPkg` to `(manifestPath: string) => { const pkg = readRawCargoPackageName(manifestPath); if (…`.
  - Calls `readRawCargoPackageName(ownerManifest)` (as `rootPkg`).
  - If `rootPkg` and `dirHasKaniHarnesses(ownerDir, excludedForRoot)`, calls `addPkg(ownerManifest)`.
  - **For each `memberDir` in `memberDirs`:**
    - If `dirHasKaniHarnesses(memberDir)`, calls `addPkg(path.join(memberDir, "Cargo.toml"))`.
  - **For each `pkg` in `workspacePkgs`:**
    - Appends `{ args: ["kani", "-p", pkg], label: pkg }` to `invocations`.
  - If `hasGen` and `!isGenInWorkspace(ownerDir, ownerManifest)` and `dirHasKaniHarnesses(genDir)`, appends `{ args: ["kani", "--manifest-path", genManifest], label: re…` to `invocations`.
  - Returns `invocations`.
- If `hasOwner` and `dirHasKaniHarnesses(ownerDir, new Set([genDir]))`, appends `{ args: ["kani", "--manifest-path", ownerManifest], label: …` to `invocations`.
- If `hasGen` and `dirHasKaniHarnesses(genDir)`, appends `{ args: ["kani", "--manifest-path", genManifest], label: re…` to `invocations`.
- Returns `invocations`.

*Source: [rust.ts:596–645](../../../../../packages/vibestack/src/targets/rust.ts#L596-L645)*

### `runKaniOrVerusVerify(opts)`

*Takes `opts` (`{ readonly mode: "kani" | "verus"; readonly req: VerifyRequ…`); asynchronously returns `Promise<StageOutcome>`.*

- Sets `{ mode, req, kept, allowMissingLocally,…` to `opts`.
- **If** `mode` is "kani":
  - **If** `!findRustBin("cargo-kani")`:
    - Sets `strict` to `!allowMissingLocally || Boolean(process.env.CI)`.
    - Returns `{ ok: !strict, summary: strict ? "cargo-kani is not installed" : "Kani skipped (not insta…`.
  - Returns `{ ok: false, summary: "no Kani harnesses (#[cfg(kani)] / #[kani::proof]) found", detail: …` if `kaniInvocations` is present and `kaniInvocations` is empty.
  - Sets `runs` to `kaniInvocations ?? [{ args: kaniArgs, label: "" }]`.
  - Calls `path.join(req.ownerDir, "gen", "Cargo.toml")` (as `genManifest`).
  - Calls `readRawCargoPackageName(genManifest)` (as `pkg`).
  - Sets `generatedRun` to `({ args }: KaniInvocation) => args.includes(genManifest) || Boolean(pkg && args.inc…`.
  - Calls `runs.some(generatedRun)` (as `generated`).
  - Sets `expected` to `opts.kaniOrigins ?? (generated ? rustKaniOrigins(req.ownerDir, req.models) : new Ma…`.
  - Returns `{ ok: false, summary: "Kani did not select the generated crate", detail: "Check the Cargo…` if `generated` is missing or false and `expected.size`.
  - Sets `bounds` to `generated ? ' Generated harnesses check initialization, single transitions and laws…`.
  - Sets `cached` to `kept && recall<number>(req.memory, kept)`.
  - Returns `{ ok: true, summary: `Kani verified ${cached} harnesses (cached).${bounds}`, detail: "", …` if `cached` and `Number.isSafeInteger(cached)` and `cached` is at least `Math.max(expected.size, runs.length)`.
  - Sets `labels` to `[]`.
  - Sets `verified` to `0`.
  - **For each `inv` in `runs`:**
    - Calls `inv.args.indexOf("--manifest-path")` (as `manifestIndex`).
    - Sets `dir` to `req.ownerDir` when `manifestIndex` is below `0`, otherwise `path.dirname(inv.args[manifestIndex + 1]!)`.
    - Calls `path.join(dir, "Cargo.lock")` (as `lock`).
    - Sets `locked` to `fileDigestIfExists(lock)` when `req.frozen`, otherwise `undefined`.
    - **If** `req.frozen`:
      - If `locked` is missing or false, returns the result of `missingFrozenCargoLockOutcome(path.relative(req.ownerDir, lock))`.
      - Awaits `runCargoCommand(["tree", "--locked", "--depth", "0", ...inv.args.slice(1)], req.ownerDi…` (as `tree`).
      - Returns `{ ok: false, summary: "Cargo.lock validation failed before Kani", detail: tree.output, ca…` if `tree.ok` is missing or false.
    - Sets `args` to `[...inv.args, "--output-format", "terse"]`.
    - Awaits `runCargoCommand(args, req.ownerDir, undefined, req.memory.actionSignal)` (as `r`).
    - Returns `{ ok: false, summary: "Kani changed Cargo.lock under --frozen", detail: r.output, cacheab…` if `locked` and `locked` is not `fileDigestIfExists(lock)`.
    - **If** `r.ok` is missing or false:
      - Calls `[...r.output.matchAll(/^Verification failed for - (\S+)\s*$/gm)] .map((match) => match[…` (as `failures`).
      - Calls `failures.map((name) => `${expected.get(name)}\n cargo kani --manifest-path gen/Cargo.to…` (as `hints`).
      - Returns `{ ok: false, summary: inv.label ? `Kani verification failed (${inv.label})` : "Kani verif…`.
    - Calls `/^Complete - ([1-9]\d*) successfully verified harnesses, 0 failures, (\d+) total\.$/m.e…` (as `summary`).
    - Returns `{ ok: false, summary: `Kani did not confirm any complete proof run${inv.label ? ` (${inv.…` if `summary` is missing or false or `summary[1]` is not `summary[2]`.
    - **If** `generatedRun(inv)` and `expected.size`:
      - Sets `checked` to `new Set([...r.output.matchAll(/^(?:Thread \d+: )?Checking harness (\S+)\.\.\.$/gm)]…`.
      - Calls `[...expected].filter(([name]) => !checked.has(name))` (as `missing`).
      - Returns `{ ok: false, summary: "Kani did not confirm every generated proof", detail: [ "Remove har…` if `missing.length` or `Number(summary[1])` is below `expected.size`.
    - Updates `verified += Number(summary[1])`.
    - If `inv.label`, appends `inv.label` to `labels`.
  - If `kept`, calls `store(req.memory, kept, verified)`.
  - Returns `{ ok: true, summary: `Kani verified ${verified} harnesses${labels.length ? ` (${labels.jo…`.
- Calls `findRustBin("verus")` (as `verusExe`).
- **If** `verusExe` is missing or false:
  - Sets `strict` to `!allowMissingLocally || Boolean(process.env.CI)`.
  - Returns `{ ok: !strict, summary: strict ? "verus is not installed" : "Verus skipped (not installed…`.
- Calls `resolveVerusTargetFiles(req.ownerDir)` (as `targetFiles`).
- Returns `{ ok: false, summary: "no src/lib.rs or src/main.rs found for Verus verification", detail…` if `targetFiles` is empty.
- Sets `cached` to `kept && recall<number>(req.memory, kept)`.
- Returns `{ ok: true, summary: `Verus verified ${cached} functions (cached)`, detail: "", cacheable…` if `cached` and `Number.isSafeInteger(cached)` and `cached` exceeds `0`.
- Sets `verified` to `0`.
- **For each `targetFile` in `targetFiles`:**
  - Sets `args` to `["--crate-type=lib", targetFile]` when `path.basename(targetFile)` is "lib.rs", otherwise `[target…`.
  - Awaits `exec(verusExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)` (as `result`).
  - Calls ``${result.stdout}\n${result.stderr}`.trim()` (as `detail`).
  - Sets `count` to `/^verification results:: ([1-9]\d*) verified, 0 errors$/m.exec(detail)?.[1]`.
  - **If** `result.status` is not `0` or `result.stopped` or `count` is missing or false:
    - Sets `reason` to `"verification failed"` when `result.status` is not `0` or `result.stopped`, otherwise `"did not confirm an…`.
    - Sets `hint` to `!count && result.status === 0 && !result.stopped ? "Include proof functions in a ve…`.
    - Returns `{ ok: false, summary: `Verus ${reason} (${path.relative(req.ownerDir, targetFile)})`, det…`.
  - Updates `verified += Number(count)`.
- If `kept`, calls `store(req.memory, kept, verified)`.
- Returns `{ ok: true, summary: `Verus verified ${verified} functions`, detail: "", cacheable: true }`.

*Source: [rust.ts:647–807](../../../../../packages/vibestack/src/targets/rust.ts#L647-L807)*

### `isRustAuditOfflineSkip(output)`

*Takes `output` (`string`); returns `boolean`.*

Returns `!RUST_ADVISORY_RE.test(output) && RUST_AUDIT_OFFLINE_RE.test(output)`.

*Source: [rust.ts:812–814](../../../../../packages/vibestack/src/targets/rust.ts#L812-L814)*

### `runRustAdvisoryTool(bin, args, ownerDir, summary, required, signal?)`

*Takes `bin` (`string`), `args` (`string[]`), `ownerDir` (`string`), `summary` (`string`), `required` (`boolean`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<StageOutcome | undefined>`.*

Awaits `exec(bin, args, ownerDir, process.env, undefined, signal)` (as `r`), calls ``${r.stdout}\n${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()` (as `out`), returns `{ ok: false, summary, detail: out, cacheable: false }` if `r.status` is not `0` or `r.stopped` and `required` or `!isRustAuditOfflineSkip(out)`, and returns `undefined`.

*Source: [rust.ts:816–830](../../../../../packages/vibestack/src/targets/rust.ts#L816-L830)*

### `runRustAuditCheck(ownerDir, signal?, opts?)`

*Takes `ownerDir` (`string`), optional `signal` (`AbortSignal`), and optional `opts` (`{ readonly required?: boolean; readonly requireDeny?: boole…`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `Boolean(opts.required)` (as `required`).
- Calls `Boolean(opts.requireDeny)` (as `requireDeny`).
- Calls `findRustBin("cargo-audit")` (as `auditBin`).
- Calls `findRustBin("cargo-deny")` (as `denyBin`).
- Returns `{ ok: false, summary: "cargo-deny is required by deny.toml but not installed", detail: "I…` if `requireDeny` and `denyBin` is missing or false.
- Returns `{ ok: false, summary: "cargo-audit or cargo-deny is required but neither is installed", d…` if `required` and `auditBin` is missing or false and `denyBin` is missing or false.
- **If** `auditBin`:
  - Sets `args` to `["audit", ...(process.env.VIBESTACK_OFFLINE ? ["--no-fetch"] : [])]`.
  - Awaits `runRustAdvisoryTool(auditBin, args, ownerDir, "Rust crate failed cargo audit", required…` (as `failure`).
  - Returns `failure` if `failure`.
- **If** `denyBin` and `auditBin` is missing or false or `requireDeny` or `fs.existsSync(path.join(ownerDir, "deny.toml"))`:
  - Sets `args` to `["deny", "check", "advisories", ...(process.env.VIBESTACK_OFFLINE ? ["--offline"] :…`.
  - Awaits `runRustAdvisoryTool(denyBin, args, ownerDir, "Rust crate failed cargo deny check adviso…` (as `failure`).
  - Returns `failure` if `failure`.
- Returns `undefined`.

*Source: [rust.ts:832–872](../../../../../packages/vibestack/src/targets/rust.ts#L832-L872)*

### `buildRustTestEnv(mode)`

*Takes `mode` (`TestProfile`).*

Returns `undefined` if `mode` is not "nightly", then returns `{ VIBESTACK_NIGHTLY: "1", PROPTEST_CASES: process.env.PROPTEST_CASES || NIGHTLY_PROPTEST_…`.

*Source: [rust.ts:874–880](../../../../../packages/vibestack/src/targets/rust.ts#L874-L880)*

### `appendRustWorkerArgs(args, isNextest, maxWorkers)`

*Takes `args` (`string[]`), `isNextest` (`boolean`), and `maxWorkers` (`number | undefined`).*

- Returns if `maxWorkers` is missing or false or `!Number.isInteger(maxWorkers)` or `maxWorkers` is below `1`.
- Sets `cap` to `(raw: string | undefined, automatic?: string) => { if (raw === undefined || raw ===…`.
- Calls `cap(process.env.CARGO_BUILD_JOBS, "default")` (as `builds`).
- Sets `tests` to `cap(process.env.NEXTEST_TEST_THREADS, "num-cpus")` when `isNextest`, otherwise `cap(process.env.RUS…`.
- If `builds`, appends `isNextest ? "--build-jobs" : "-j"` to `args`.
- **If** `tests`:
  - **If** `isNextest`:
    - Appends `"--test-threads"` to `args`.
  - **Otherwise:**
    - Appends `"--"` to `args`.

*Source: [rust.ts:882–899](../../../../../packages/vibestack/src/targets/rust.ts#L882-L899)*

### `missingFrozenCargoLockOutcome(lockLabel?)`

*Takes optional `lockLabel` (`string`); returns `StageOutcome`.*

Returns `{ ok: false, summary: `${lockLabel} is missing under --frozen`, detail: `Generate and com…`.

*Source: [rust.ts:901–908](../../../../../packages/vibestack/src/targets/rust.ts#L901-L908)*

### `typecheckRustOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolveRustManifests(req.ownerDir)` (as `{ ownerManifest, genManifest, hasOwner,…`).
- Returns `undefined` if `hasOwner` is missing or false and `hasGen` is missing or false.
- Calls `Boolean(req.frozen)` (as `frozen`).
- Calls `isFormatSkipped(req.owner.stages)` (as `skipFormat`).
- Sets `skipAudit` to `req.owner.stages.audit === "skip"`.
- Sets `auditRequired` to `!skipAudit && req.owner.stages.verify === "audit"`.
- Calls `fs.existsSync(path.join(req.ownerDir, "deny.toml"))` (as `hasDenyToml`).
- Sets `hasCargoLock` to `hasOwner && fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
- If `frozen` and `hasOwner` and `hasCargoLock` is missing or false, returns the result of `missingFrozenCargoLockOutcome()`.
- Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…` if `auditRequired` and `hasOwner` and `hasCargoLock` is missing or false.
- Sets `useLocked` to `frozen && hasCargoLock`.
- Sets `liveAudit` to `!skipAudit && hasCargoLock && Boolean(auditRequired || hasDenyToml || findRustBin("…`.
- Sets `audit` to `() => liveAudit ? runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { requir…`.
- Sets `fmtArgs` to `resolveUserCargoFmtArgs(req.ownerDir, ownerManifest)` when `skipFormat` is missing or false and `hasOwner`, otherwise `un…`.
- Awaits `fingerprintRust(req.ownerDir, "types")` (as `fp`).
- Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && fp.extra.clippy && (!fmtArgs || …` (as `identified`).
- Calls `rustInputs(req.ownerDir, "types", "normal")` (as `inputs`).
- Sets `kept` to `identified && inputs.key ? await entry(req.root, "types", req.dirPrefix, { format: …`.
- Sets `success` to `() => rustOutcome({ ok: true, summary: "Rust crate passes policy lint and cargo cli…`.
- Returns `(await audit()) ?? success()` if `kept` and `recall<boolean>(req.memory, kept)`.
- Sets `targetFlags` to `[ ...(hasOwner ? (isWorkspaceManifest(ownerManifest) ? ["--workspace"] : ["--manife…`.
- Returns `{ ok: false, summary: "rustfmt is not installed", detail: "Install rustfmt with `rustup c…` if `fmtArgs` and `!findRustBin("rustfmt")`.
- Calls `ensureClippyConfDir(req.root, req.ownerDir)` (as `clippyConfDir`).
- Calls `hasRustLibTarget(req.ownerDir, ownerManifest, hasOwner, hasGen)` (as `denyLibPrint`).
- Runs `policyLintStageFailure(req.ownerDir, "rust")` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `runStrictCargoClippy({ targetFlags, ownerDir: req.ownerDir,…` and `audit()` concurrently (as `[policyFailure, fmtRes, clippyFailure, …`).
- Returns `policyFailure` if `policyFailure`.
- Returns `{ ok: false, summary: "Rust crate failed cargo fmt --check", detail: fmtRes.output, cache…` if `fmtRes` and `fmtRes.ok` is missing or false.
- Returns `clippyFailure` if `clippyFailure`.
- If `kept`, calls `store(req.memory, kept, true)`.
- Returns `auditFailure ?? success()`.

*Source: [rust.ts:910–1003](../../../../../packages/vibestack/src/targets/rust.ts#L910-L1003)*

### `rustTestSubcommand()`

*Returns `string[]`.*

Returns `findRustBin("cargo-nextest") ? ["nextest", "run", "--no-tests=warn"] : ["test"]`.

*Source: [rust.ts:1005–1007](../../../../../packages/vibestack/src/targets/rust.ts#L1005-L1007)*

### `rustTestEvidence(output, nextest)`

*Takes `output` (`string`) and `nextest` (`boolean`); returns `{ passed: any; names: Set<any>; }`.*

- Calls `stripVTControlCharacters(output)` (as `plain`).
- Sets `result` to `/^ *Summary +\[[^\]]+\] +\d+ tests? run: (\d+) passed\b/gm` when `nextest`, otherwise `/^test resul…`.
- Calls `[...plain.matchAll(result)].reduce((n, m) => n + Number(m[1]), 0)` (as `passed`).
- Sets `names` to `/^ *(?:PASS|LEAK|FLAKY(?: \d+\/\d+)?|TRY \d+ PASS) +\[.*\] .+ (\w+)$/gm` when `nextest`, otherwise `…`.
- Returns `{ passed, names: new Set([...plain.matchAll(names)].map((m) => m[1])) }`.

*Source: [rust.ts:1009–1019](../../../../../packages/vibestack/src/targets/rust.ts#L1009-L1019)*

### `rustProjectTests(ownerDir, files, properties)`

*Takes `ownerDir` (`string`), `files` (`ReadonlySet<string>`), and `properties` (`readonly string[]`); returns `{ authored: boolean; collision: boolean; }`.*

- Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Sets `authored` to `false`.
- Sets `collision` to `false`.
- **For each `file` in `files`:**
  - If `path.resolve(file).startsWith(genPrefix)`, skips to the next iteration.
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - If `authored` is missing or false and `text.includes("test")`, updates `authored = /#\s*\[\s*(?:\w+::)*(?:test|rstest|test_case|proptest)\s*[\…`.
  - If `collision` is missing or false, updates `collision = properties.some((name) => text.includes(name))`.
  - If `authored` and `collision` or `properties.length` is missing or false, exits the loop.
- Returns `{ authored, collision }`.

*Source: [rust.ts:1021–1033](../../../../../packages/vibestack/src/targets/rust.ts#L1021-L1033)*

### `testRustOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolveRustManifests(req.ownerDir)` (as `{ ownerManifest, genManifest, hasOwner,…`).
- Sets `wantsProptest` to `req.owner.faces.proptest !== false`.
- Calls `path.join(req.ownerDir, "gen", "tests", "properties.rs")` (as `propertyFile`).
- Sets `hasGenProps` to `hasGen && wantsProptest && fs.existsSync(propertyFile)`.
- Returns `undefined` if `hasOwner` is missing or false and `hasGenProps` is missing or false.
- Calls `Boolean(req.frozen)` (as `frozen`).
- Sets `hasCargoLock` to `hasOwner && fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
- If `frozen` and `hasOwner` and `hasCargoLock` is missing or false, returns the result of `missingFrozenCargoLockOutcome()`.
- Sets `useLocked` to `frozen && hasCargoLock`.
- Calls `buildRustTestEnv(req.mode)` (as `testEnv`).
- Calls `rustTestSubcommand()` (as `subcmd`).
- Sets `isNextest` to `subcmd[0] === "nextest"`.
- Awaits `fingerprintRust(req.ownerDir, "tests")` (as `fp`).
- Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && (!isNextest || fp.extra.nextest))` (as `identified`).
- Calls `rustInputs(req.ownerDir, "tests", req.mode)` (as `inputs`).
- Sets `key` to `inputs.key`.
- Sets `kept` to `!req.fresh && identified && key ? await withTestsTools(false, () => entry(req.root,…`.
- Sets `cached` to `kept && recall<number>(req.memory, kept)`.
- If `cached` and `Number.isSafeInteger(cached)` and `cached` exceeds `0`, returns the result of `rustOutcome({ ok: true, summary: `Rust tests pass (cached, ${cached} passed)`, detail: …`.
- Sets `isWorkspace` to `hasOwner && isWorkspaceManifest(ownerManifest)`.
- Sets `genIncludedInWorkspace` to `isWorkspace && isGenInWorkspace(req.ownerDir, ownerManifest)`.
- Sets `hasDoctests` to `hasOwner && workspaceHasDoctests(req.ownerDir, inputs.files)`.
- Sets `properties` to `hasGenProps ? [...fs.readFileSync(propertyFile, "utf8").matchAll(/#\[test\]\s*fn (\…`.
- Calls `rustProjectTests(req.ownerDir, inputs.code, genIncludedInWorkspace ? properties : [])` (as `project`).
- Sets `separate` to `project.collision && readRawCargoPackageName(genManifest)`.
- Returns `{ ok: false, summary: "Cannot identify the generated property test package", detail: "Rer…` if `project.collision` and `separate` is missing or false.
- Sets `authored` to `0`.
- Sets `confirmed` to `new Set<string>()`.
- Sets `count` to `(output: string, generated: boolean) => { const { passed, names } = rustTestEvidenc…`.
- **If** `hasOwner`:
  - Sets `args` to `[...subcmd, "--workspace"]` when `isWorkspace`, otherwise `[...subcmd, "--manifest-path", ownerMani…`.
  - If `separate`, appends `"--exclude"` to `args`.
  - If `useLocked`, appends `"--locked"` to `args`.
  - If `isNextest` is missing or false and `hasDoctests` is missing or false, appends `"--all-targets"` to `args`.
  - If `isNextest` and `genIncludedInWorkspace`, appends `"--status-level"` to `args`.
  - Calls `appendRustWorkerArgs(args, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(args, req.ownerDir, testEnv, req.memory.actionSignal)` (as `r`).
  - Returns `{ ok: false, summary: "Rust tests failed", detail: r.output, cacheable: false }` if `r.ok` is missing or false.
  - Calls `count(r.output, genIncludedInWorkspace && !separate)`.
  - **If** `isNextest` and `hasDoctests`:
    - Sets `docArgs` to `["test", "--workspace", "--doc"]` when `isWorkspace`, otherwise `["test", "--manifest-path", ownerM…`.
    - If `useLocked`, appends `"--locked"` to `docArgs`.
    - Calls `appendRustWorkerArgs(docArgs, false, req.maxWorkers)`.
    - Awaits `runCargoCommand(docArgs, req.ownerDir, testEnv, req.memory.actionSignal)` (as `docRes`).
    - Returns `{ ok: false, summary: "Rust doctests failed", detail: docRes.output, cacheable: false }` if `docRes.ok` is missing or false.
    - Updates `authored += rustTestEvidence(docRes.output, false).passed`.
- **If** `hasGenProps` and `genIncludedInWorkspace` is missing or false or `separate`:
  - Sets `hasGenLock` to `hasCargoLock` when `genIncludedInWorkspace`, otherwise `fs.existsSync(path.join(req.ownerDir, "gen"…`.
  - If `frozen` and `hasGenLock` is missing or false, returns the result of `missingFrozenCargoLockOutcome("gen/Cargo.lock")`.
  - Sets `genArgs` to `[...subcmd, "--manifest-path", genManifest, ...(frozen && hasGenLock ? ["--locked"]…`.
  - **If** `separate` is missing or false:
    - Appends `"--test"` to `genArgs`.
  - **Otherwise:**
    - If `isNextest` is missing or false and `hasDoctests` is missing or false, appends `"--all-targets"` to `genArgs`.
  - If `isNextest`, appends `"--status-level"` to `genArgs`.
  - Calls `appendRustWorkerArgs(genArgs, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(genArgs, req.ownerDir, testEnv, req.memory.actionSignal)` (as `propRes`).
  - Returns `{ ok: false, summary: "Rust generated property tests failed", detail: propRes.output, cac…` if `propRes.ok` is missing or false.
  - Calls `count(propRes.output, true)`.
- **If** `hasGenProps` and `properties.length` is missing or false or `confirmed.size` is not `properties.length`:
  - Calls `properties.filter((name) => !confirmed.has(name))` (as `missing`).
  - Returns `{ ok: false, summary: "Rust did not confirm every generated property test", detail: `Chec…`.
- Sets `passed` to `authored + confirmed.size`.
- Returns `{ ok: false, summary: "Rust did not confirm execution of project tests", detail: "Check f…` if `authored` is below `0` or `passed` is missing or false or `authored` is missing or false and `hasOwner` and `project.authored`.
- If `kept`, calls `store(req.memory, kept, passed)`.
- Returns the result of `rustOutcome({ ok: true, summary: `Rust tests pass${isNextest ? (hasDoctests ? " (nextes…`.

*Source: [rust.ts:1035–1152](../../../../../packages/vibestack/src/targets/rust.ts#L1035-L1152)*

### `verifyRustOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets `mode` to `req.owner.stages.verify`.
- Returns `undefined` if `mode` is not "kani" and `mode` is not "verus" and `mode` is not "audit".
- **If** `mode` is "audit":
  - Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…` if `!fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
  - Awaits `runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { required: true, requireDeny:…` (as `failure`).
  - Returns `failure` if `failure`.
  - Returns `{ ok: true, summary: "Rust advisories verified", detail: "", cacheable: false }`.
- Awaits `fingerprintRust(req.ownerDir, mode)` (as `fp`).
- Calls `Boolean(fp.extra?.[mode] && (mode !== "kani" || (fp.extra.cargo && fp.version !== "unkn…` (as `identified`).
- Calls `rustInputs(req.ownerDir, "types", "normal")` (as `inputs`).
- Sets `kaniInvocations` to `resolveKaniTargetInvocations(req.ownerDir)` when `mode` is "kani", otherwise `undefined`.
- Sets `kaniOrigins` to `rustKaniOrigins(req.ownerDir, req.models)` when `mode` is "kani", otherwise `undefined`.
- Sets `kept` to `identified && inputs.key ? await entry(req.root, "action", `rust-verify:${req.dirPr…`.
- Calls `path.join(req.ownerDir, "Cargo.toml")` (as `ownerManifest`).
- Sets `kaniArgs` to `fs.existsSync(ownerManifest) && isWorkspaceManifest(ownerManifest) ? ["kani", "--wo…`.
- Awaits `runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: false, kaniArgs, kaniInvoc…` (as `result`).
- Returns the result of `rustOutcome(result, inputs, identified)`.

*Source: [rust.ts:1154–1196](../../../../../packages/vibestack/src/targets/rust.ts#L1154-L1196)*

### `rustTarget`

*Returns `TargetBackend`.*

Sets `rustTarget` to `{ id: "rust", label: "Rust", mode: "native-core", extensions: RUST_EXTENSIONS, mani…`.

*Source: [rust.ts:1198–1216](../../../../../packages/vibestack/src/targets/rust.ts#L1198-L1216)*
