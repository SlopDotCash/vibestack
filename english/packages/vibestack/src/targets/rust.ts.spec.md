# rust.ts

*Source: [packages/vibestack/src/targets/rust.ts](../../../../../packages/vibestack/src/targets/rust.ts) · TypeScript · rev `dcd1f5c6868d`*

## Types & Contracts

- **`KaniInvocation`** *(interface)* — readonly `args: string[]`, readonly `label: string` · [rust.ts:591–594](../../../../../packages/vibestack/src/targets/rust.ts#L591-L594)

## Behavior

### `isRustFile(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name ends with ".rs" or the rust config files (`RUST_CONFIG_FILES`) already contains the name.

*Source: [rust.ts:95](../../../../../packages/vibestack/src/targets/rust.ts#L95)*

### `isRustTestFile(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns whether `/(?:^|\/)tests\/.*\.rs$/.test(relPosixPath)` or `/_test\.rs$/.test(relPosixPath)`.

*Source: [rust.ts:97–99](../../../../../packages/vibestack/src/targets/rust.ts#L97-L99)*

### `cargoExtraDirs()`

*Returns `string[]`.*

Returns whether `[path.join(process.env.CARGO_HOME || path.join(os.homedir(), ".cargo"), "bin"), path.join…`.

*Source: [rust.ts:101–103](../../../../../packages/vibestack/src/targets/rust.ts#L101-L103)*

### `findRustBin(name)`

*Takes `name` (`string`); returns `string | undefined`.*

Delegates to `findBinaryIn(name, cargoExtraDirs())`.

*Source: [rust.ts:105–107](../../../../../packages/vibestack/src/targets/rust.ts#L105-L107)*

### `resolveUserCargoFmtArgs(ownerDir, ownerManifest)`

*Takes `ownerDir` (`string`) and `ownerManifest` (`string`); returns `string[] | undefined`.*

- Returns `["fmt", "--manifest-path", ownerManifest, "--", "--check"]` if `!isWorkspaceManifest(ownerManifest)`.
- Calls `path.resolve(ownerDir, "gen")`.
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
- Returns `["fmt", "--all", "--", "--check"]` if the members is empty.
- Sets the user members to `new Set(members.filter((d) => path.resolve(d) !== genDir))`.
- If `readRawCargoPackageName(ownerManifest)`, calls `userMembers.add(path.resolve(ownerDir))`.
- Returns nothing (`undefined`) if the user members' size is 0.
- Calls `[...userMembers] .map((d) => readRawCargoPackageName(path.join(d, "Cargo.toml"))) .filt…`.
- Returns `["fmt", "--all", "--", "--check"]` when the pkgs is empty, otherwise returns `["fmt", "--check", ...pkgs.flatMap((pkg) => ["-p", pkg])]`.

*Source: [rust.ts:111–128](../../../../../packages/vibestack/src/targets/rust.ts#L111-L128)*

### `ensureClippyConfDir(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `string | undefined`.*

- Sets the user content to "".
- Walks through each name in `["clippy.toml", ".clippy.toml"]`:
  - Calls `path.join(ownerDir, name)`.
  - When `fs.existsSync(candidate)`:
    - Tries to updates the user content to `fs.readFileSync(candidate, "utf8")`; if that fails, returns nothing (`undefined`).
    - Exits the loop.
- Walks through each key in the clippy test allow keys (`CLIPPY_TEST_ALLOW_KEYS`):
  - Returns nothing (`undefined`) if `new RegExp(`^\\s*${key}\\s*=\\s*false\\b`, "m").test(userContent)`.
- Calls `CLIPPY_TEST_ALLOW_KEYS .filter((key) => !new RegExp(`^\\s*${key}\\s*=`, "m").test(userC…`.
- If `!/^\s*too-many-lines-threshold\s*=/m.test(userContent)`, appends ``too-many-lines-threshold = ${CLIPPY_MAX_LINES_THRESHOLD}`` to the missing lines.
- Sets the merged to `userContent ? `${userContent.trimEnd()}\n${missingLines.length ? `${missingLines.jo…`.
- Calls `path.join(cacheDirectory(root), "clippy", digest(merged))`.
- Calls `path.join(confDir, "clippy.toml")`.
- Sets the existing to `fs.readFileSync(confFile, "utf8")` when `fs.existsSync(confFile)`, otherwise nothing (`undefined`).
- If the existing is not the merged, calls `writeWhole(confFile, merged)`.
- Returns the conf directory.

*Source: [rust.ts:130–162](../../../../../packages/vibestack/src/targets/rust.ts#L130-L162)*

### `workspaceHasDoctests(ownerDir, files?)`

*Takes `ownerDir` (`string`) and optional `files` (`string[]`); returns `boolean`.*

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Walks through each file in the files:
  - When the file ends with ".rs":
    - Calls `path.resolve(file)`.
    - When `!(abs.startsWith(genPrefix))`:
      - Calls `path.relative(ownerDir, abs).replaceAll(path.sep, "/")`.
      - When `!(isRustTestFile(rel))`:
        - Tries to returns true if `/^\s*\/\/[/!]\s*```/m.test(fs.readFileSync(abs, "utf8"))`; if that fails, skips to the next iteration.
- Returns false.

*Source: [rust.ts:164–179](../../../../../packages/vibestack/src/targets/rust.ts#L164-L179)*

### `packageHasLibTarget(pkgDir)`

*Takes `pkgDir` (`string`); returns `boolean`.*

- Returns true if `fs.existsSync(path.join(pkgDir, "src", "lib.rs"))`.
- Calls `path.join(pkgDir, "Cargo.toml")`.
- Returns false if `!fs.existsSync(manifestPath)`.
- Tries to delegates to `/^\s*\[lib\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, returns false.

*Source: [rust.ts:181–190](../../../../../packages/vibestack/src/targets/rust.ts#L181-L190)*

### `hasRustLibTarget(ownerDir, ownerManifest, hasOwner, hasGen)`

*Takes `ownerDir` (`string`), `ownerManifest` (`string`), `hasOwner` (`boolean`), and `hasGen` (`boolean`); returns `boolean`.*

- Returns whether the has gen exists and `packageHasLibTarget(path.join(ownerDir, "gen"))` if the has owner is missing.
- Returns true if `packageHasLibTarget(ownerDir)`.
- Returns false if `!isWorkspaceManifest(ownerManifest)`.
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
- Delegates to `members.some((memberDir) => packageHasLibTarget(memberDir))`.

*Source: [rust.ts:192–198](../../../../../packages/vibestack/src/targets/rust.ts#L192-L198)*

### `collectRustFiles(dir, kind, cwd?)`

*Takes `dir` (`string`), `kind` (`"types" | "tests" | "driver" | "explore"`), and optional `cwd` (`string`); returns `{ files: string[]; code: Set<string>; extraFiles: string[]; environment: string; unresolved: string | undefined; }`.*

- Sets the keep to `(file: string) => { if (kind === "types" || kind === "tests") return true; const re…`.
- Sets the unresolved to nothing (`undefined`).
- Calls `collectOwnerFiles(dir, SKIP_DIRS, isRustFile, [], (file) => { if (keep(file)) unresolve…`.
- Sets the collected to `new Set(sources)`.
- Sets the assets to whether `new Set<string>()`.
- Sets the code to `new Set(sources.filter((file) => file.endsWith(".rs")))`.
- Walks through each file in the code:
  - Calls `rustSourceInputs(file)`.
  - Walks through each include in the includes:
    - Calls `resolveRustInclude(dir, file, include)`.
    - When the asset is missing:
      - Updates `unresolved ??= `cannot safely track a Rust include in ${path.relative(dir,…`.
    - Otherwise:
      - Adds the asset to the assets.
      - Adds the asset to the collected.
      - If `include?.source`, adds the asset to the code.
  - If the dynamic exists, updates `unresolved ??= `untracked Rust ${dynamic} input in ${path.relative(dir, fi…`.
- Sets the check cargo config to `(baseDir: string) => { for (const rel of [".cargo/config.toml", ".cargo/config"]) {…`.
- Calls `checkCargoConfig(dir)`.
- Calls `path.join(dir, "Cargo.toml")`.
- When `fs.existsSync(manifestPath)` and `isWorkspaceManifest(manifestPath)`:
  - Walks through each member directory in `parseWorkspaceMemberDirs(dir, manifestPath)`:
    - Calls `checkCargoConfig(memberDir)`.
- Walks through each file in the collected:
  - If the code does not contain the file, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustSettingsFiles(cwd, kind === "tests")`.
- Walks through each file in the settings:
  - If the collected does not contain the file and `/^config(?:\.toml)?$/.test(path.basename(file))`, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustEnvironment(settings, kind === "tests")`.
- Returns `{ files: [...collected].sort((a, b) => a.localeCompare(b)), code, extraFiles: [...assets]…`.

*Source: [rust.ts:200–249](../../../../../packages/vibestack/src/targets/rust.ts#L200-L249)*

### `rustEnvironment(files, tests)`

*Takes `files` (`readonly string[]`) and `tests` (`boolean`); returns `string`.*

Calls `files.map((file) => [path.basename(file), fileDigestIfExists(file)])`, then delegates to `digest(JSON.stringify([targetEnvironment("rust", tests), settings]))`.

*Source: [rust.ts:251–254](../../../../../packages/vibestack/src/targets/rust.ts#L251-L254)*

### `rustFastStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Calls `collectRustFiles(ownerDir, "tests")`.
- Sets the non gen to an empty list.
- Sets the gen files to an empty list.
- Walks through each file in the all files:
  - When `path.resolve(file).startsWith(genPrefix)`:
    - Appends the file to the gen files.
  - Otherwise:
    - Appends the file to the non gen.
- Calls `RUST_BINS.map((name) => ({ name, path: findRustBin(name) }))`.
- Returns `[ ["env:rust", environment], ...computeOwnerFastStamps(root, nonGen, clock, bins), ...com…`.

*Source: [rust.ts:256–271](../../../../../packages/vibestack/src/targets/rust.ts#L256-L271)*

### `rustInputs(ownerDir, kind, mode)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), and `mode` (`TestProfile`); returns `{ key: string | undefined; files: string[]; code: Set<string>; extraFiles: string[]; unresolved: string | undefined; }`.*

Calls `collectRustFiles(ownerDir, kind)`, sets the key to nothing (`undefined`) when the unresolved exists, otherwise `computeOwnerFingerprint(ownerDir, files, `rust-v6:${enviro…`, and returns `key`, `files`, `code`, `extraFiles`, and `unresolved`.

*Source: [rust.ts:273–277](../../../../../packages/vibestack/src/targets/rust.ts#L273-L277)*

### `rustExploreFingerprint(ownerDir, mode)`

*Takes `ownerDir` (`string`) and `mode` (`TestProfile`); returns `string | undefined`.*

Calls `collectRustFiles(ownerDir, "explore")`, then returns `unresolved ? undefined : computeOwnerFingerprint(ownerDir, files, `rust-explore-v1:${envi…`.

*Source: [rust.ts:279–282](../../../../../packages/vibestack/src/targets/rust.ts#L279-L282)*

### `rustOutcome(result, inputs, identified)`

*Takes `result` (`StageOutcome`), `inputs` (`ReturnType<typeof rustInputs>`), and `identified` (`boolean`); returns `StageOutcome`.*

Returns the result if the result's ok is missing, sets the reason to `inputs.unresolved ?? (!identified ? "tool version unavailable" : undefined)`, and returns whether `{ ...result, extraFiles: inputs.extraFiles, cacheable: Boolean(result.cacheable && inputs…`.

*Source: [rust.ts:284–293](../../../../../packages/vibestack/src/targets/rust.ts#L284-L293)*

### `wireJsonLine(value)`

*Takes `value`; returns `string`.*

Delegates to `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [rust.ts:295–297](../../../../../packages/vibestack/src/targets/rust.ts#L295-L297)*

### `toolVersion(cmd, args, cwd)`

*Takes `cmd` (`string`), `args` (`string[]`), and `cwd` (`string`); returns `Promise<string | undefined>`.*

Delegates to `probeToolVersion(findRustBin(cmd), args, cwd)`.

*Source: [rust.ts:299–301](../../../../../packages/vibestack/src/targets/rust.ts#L299-L301)*

### `fingerprintRust(ownerDir, stage?)`

*Takes `ownerDir` (`string`) and optional `stage` (`"types" | "tests" | "kani" | "verus"`); asynchronously returns `Promise<TargetFingerprint>`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Sets the audit bin to whether the stage is missing and `findRustBin("cargo-audit")`.
- Sets the deny bin to whether the stage is missing and `findRustBin("cargo-deny")`.
- Sets the types to !stage || stage === "types.
- Runs `toolVersion("rustc", ["--version"], cwd)` and `toolVersion("cargo", ["--version"], cwd)` and `types ? toolVersion("cargo", ["clippy", "--version"], cwd) …` and `types ? toolVersion("rustfmt", ["--version"], cwd) : undefi…` and `(!stage || stage === "tests") && findRustBin("cargo-nextest…` and `(!stage || stage === "kani") && findRustBin("cargo-kani") ?…` and `!stage || stage === "verus" ? toolVersion("verus", ["--vers…` and `auditBin ? probeToolVersion(auditBin, ["audit", "--version"…` and `denyBin ? probeToolVersion(denyBin, ["deny", "--version"], …` concurrently.
- Sets the extra to an empty object.
- If the cargo ver exists, updates `extra.cargo = cargoVer`.
- If the clippy ver exists, updates `extra.clippy = clippyVer`.
- If the rustfmt ver exists, updates `extra.rustfmt = rustfmtVer`.
- If the nextest ver exists, updates `extra.nextest = nextestVer`.
- If the kani ver exists, updates `extra.kani = kaniVer`.
- If the verus ver exists, updates `extra.verus = verusVer`.
- If the audit ver exists, updates `extra.audit = auditVer`.
- If the deny ver exists, updates `extra.deny = denyVer`.
- Returns whether `{ id: "rust", version: rustcVer || "unknown", extra, }`.

*Source: [rust.ts:303–333](../../../../../packages/vibestack/src/targets/rust.ts#L303-L333)*

### `resolveRustReplayArgs(ownerDir, frozen)`

*Takes `ownerDir` (`string`) and `frozen` (`boolean`); returns `string[] | undefined`.*

Calls `resolveRustManifests(ownerDir)`, returns nothing (`undefined`) if the has gen is missing, sets the package to whether the has owner exists and `isGenInWorkspace(ownerDir, ownerManifest)` and `readRawCargoPackageName(ge…`, and returns `["test", ...(frozen ? ["--locked"] : []), ...(pkg ? ["-p", pkg] : ["--manifest-path", gen…`.

*Source: [rust.ts:335–341](../../../../../packages/vibestack/src/targets/rust.ts#L335-L341)*

### `runRustReplayItems(items)`

*Takes `items` (`readonly ReplayItem[]`).*

- Returns if the items is empty.
- Sets the first to `items[0]!.req`.
- Calls `resolveRustReplayArgs(first.ownerDir, Boolean(first.frozen))`.
- When the resolved is missing:
  - Calls `path.join(first.ownerDir, "gen", "Cargo.toml")`.
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: `no generated Rust crate found at ${missing}` })`.
  - Returns.
- Calls `path.join(cacheDirectory(first.root), `replay-rust-${randomUUID()}.jsonl`)`.
- Calls `writeWhole(tracePath, items.map((item) => item.traceContent).join(""))`.
- Awaits `runCargoCommand(resolved, first.ownerDir, { VIBESTACK_REPLAY_TRACES: tracePath, VIBESTA…`.
- Calls `items.reduce((total, item) => total + item.req.traces.length, 0)`.
- Calls `/^VibeStack replayed (\d+) traces$/m.exec(r.output)`.
- When `r.ok` and `!/test result: ok\. 1 passed; 0 failed/.test(stripVTControlCharacters(r.output))` or `Number(replayed?.[1])` is not the expected:
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: `cargo did not confirm execution of all ${expected} …`.
  - Returns.
- When `r.ok`:
  - Walks through each item in the items:
    - If `item.kept`, calls `store(item.req.memory, item.kept, true)`.
    - Calls `item.resolve({ ok: true, summary: item.okSummary, cacheable: Boolean(item.kept) })`.
  - Returns.
- When the items' length is 1:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Rust core disagreed with Quint on ${…`.
  - Returns.
- Calls `Math.floor(items.length / 2)`.
- Awaits `runRustReplayItems(items.slice(0, mid))`.
- Awaits `runRustReplayItems(items.slice(mid))`.

*Source: [rust.ts:343–390](../../../../../packages/vibestack/src/targets/rust.ts#L343-L390)*

### `rustReplayInputs(ownerDir)`

*Takes `ownerDir` (`string`); asynchronously returns `Promise<{ inputs: string; rustc: string; cargo: string; } | undefined>`.*

- Calls `path.join(ownerDir, "gen")`.
- Calls `collectRustFiles(gen, "tests", ownerDir)`.
- Returns nothing (`undefined`) if the unresolved exists.
- Walks through each file in `["Cargo.toml", "Cargo.lock", ".cargo/config", ".cargo/confi…`:
  - Calls `path.join(ownerDir, file)`.
  - When `fs.existsSync(candidate)`:
    - Returns nothing (`undefined`) if `untrackedRustInput(ownerDir, candidate, true)`.
    - Appends the candidate to the files.
- Calls `computeOwnerFingerprint(ownerDir, files, `rust-replay-v3:${environment}`, "tests", "nor…`.
- Runs `["rustc", "cargo"].map((cmd) => toolVersion(cmd, ["--versio…` concurrently.
- Returns whether the inputs exists and the rustc exists and `cargo ? { inputs, rustc, cargo } : undefined`.

*Source: [rust.ts:392–405](../../../../../packages/vibestack/src/targets/rust.ts#L392-L405)*

### `prepareRustReplayItem(req, batch)`

*Takes `req` (`ReplayRequest`) and `batch` (`Map<string, ReturnType<typeof rustReplayInputs>>`); asynchronously returns `Promise<PreparedReplay>`.*

- Calls `missingReplayEvidence(req)`.
- Returns `{ immediate: missing }` if the missing exists.
- Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
- Returns `{ immediate: { ok: false, summary: `no generated Rust crate found at ${manifest}` } }` if `!fs.existsSync(manifest)`.
- Calls `req.traces.map((trace) => wireJsonLine({ module: req.spec.name, trace }))`.
- Sets the trace content to ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)`.
- Calls `path.resolve(req.ownerDir)`.
- Sets the pending to `batch.get(dir) ?? rustReplayInputs(dir)`.
- Saves the directory in the batch.
- Sets the gen inputs to the pending.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `genInputs ? await entry(req.root, "action", `rust-replay:${relOwner}:${req.spec.nam…`.
- Sets the ok summary to ``generated Rust agrees with Quint on ${req.traces.length} traces${req.wireRoundtrip…`.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }` when the kept exists and `recall<boolean>(req.memory, kept)`, otherwise returns `traceContent`, `kept`, and `okSummary`.

*Source: [rust.ts:407–436](../../../../../packages/vibestack/src/targets/rust.ts#L407-L436)*

### `replayRustBatch(reqs)`

*Takes `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

Sets the batch to whether `new Map<string, ReturnType<typeof rustReplayInputs>>()`, then delegates to `runGroupedReplayBatch(reqs, (req) => prepareRustReplayItem(req, batch), runRustReplayIt…`.

*Source: [rust.ts:438–441](../../../../../packages/vibestack/src/targets/rust.ts#L438-L441)*

### `replayRustOwner(req)`

*Takes `req` (`ReplayRequest`); returns `Promise<StageOutcome>`.*

Returns `new Promise((resolve, reject) => { pendingReplays.push({ req, resolve, reject }); if (pen…`.

*Source: [rust.ts:445–457](../../../../../packages/vibestack/src/targets/rust.ts#L445-L457)*

### `resolveRustManifests(ownerDir)`

*Takes `ownerDir` (`string`); returns `{ ownerManifest: any; genManifest: any; hasOwner: any; hasGen: any; }`.*

Calls `path.join(ownerDir, "Cargo.toml")`, calls `path.join(ownerDir, "gen", "Cargo.toml")`, and returns `{ ownerManifest, genManifest, hasOwner: fs.existsSync(ownerManifest), hasGen: fs.existsSy…`.

*Source: [rust.ts:459–468](../../../../../packages/vibestack/src/targets/rust.ts#L459-L468)*

### `runStrictCargoClippy(opts)`

*Takes `opts` (`{ readonly targetFlags: readonly string[]; readonly ownerDi…`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets the clippy environment to `{ CLIPPY_CONF_DIR: opts.clippyConfDir }` when `opts.clippyConfDir`, otherwise nothing (`undefined`).
- When `opts.clippyConfDir`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--all-targets", "--", ...STRICT_CLIPP…`.
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--all-targets)`, detai…` if the single's ok is missing.
- Otherwise:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--bins", "--", ...STRICT_CLI…`.
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib --bins)`, detail…` if the strict clippy's ok is missing.
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--tests", "--", ...STRICT_CLIPPY_TEST…`.
  - Returns `{ ok: false, summary: `${opts.testSubject} failed cargo clippy (--tests)`, detail: testsC…` if the tests clippy's ok is missing.
- When `opts.denyLibPrint`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--", ...STRICT_CLIPPY_FLAGS,…`.
  - Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib print bans)`, de…` if the lib print's ok is missing.
- Returns nothing (`undefined`).

*Source: [rust.ts:470–542](../../../../../packages/vibestack/src/targets/rust.ts#L470-L542)*

### `resolveVerusTargetFiles(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Calls `path.join(ownerDir, "Cargo.toml")`.
- Sets the pick root to `(dir: string): string | undefined => { const libRs = path.join(dir, "src", "lib.rs"…`.
- When `fs.existsSync(ownerManifest)` and `isWorkspaceManifest(ownerManifest)`:
  - Calls `path.resolve(ownerDir, "gen")`.
  - Sets the targets to an empty list.
  - Walks through each member directory in `new Set([path.resolve(ownerDir), ...parseWorkspaceMemberDir…`:
    - When `path.resolve(memberDir)` is not the gen directory:
      - Calls `pickRoot(memberDir)`.
      - If the root file exists, appends the root file to the targets.
  - Returns the targets if the targets is non-empty.
- Calls `pickRoot(ownerDir)`.
- Returns `single ? [single] : []`.

*Source: [rust.ts:544–565](../../../../../packages/vibestack/src/targets/rust.ts#L544-L565)*

### `dirHasKaniHarnesses(dir, excludedAbsDirs?)`

*Takes `dir` (`string`) and optional `excludedAbsDirs` (`ReadonlySet<string>`); returns `boolean`.*

- Returns false if `!fs.existsSync(dir)`.
- Calls `path.resolve(dir)`.
- Walks through each direction in `collectOwnerFiles(resolvedDir, SKIP_DIRS, (name) => name.en…`:
  - Calls `path.resolve(resolvedDir, rel)`.
  - Sets the excluded to false.
  - Walks through each ex in the excluded abs dirs:
    - When the abs is the ex or the abs starts with `${ex}${path.sep}`:
      - Updates the excluded to true.
      - Exits the loop.
  - When `!(excluded)`:
    - Tries to returns true if `KANI_HARNESS_RE.test(fs.readFileSync(abs, "utf8"))`; if that fails, skips to the next iteration.
- Returns false.

*Source: [rust.ts:569–589](../../../../../packages/vibestack/src/targets/rust.ts#L569-L589)*

### `resolveKaniTargetInvocations(ownerDir)`

*Takes `ownerDir` (`string`); returns `KaniInvocation[]`.*

- Calls `resolveRustManifests(ownerDir)`.
- Calls `path.resolve(ownerDir, "gen")`.
- Sets the invocations to an empty list.
- When the has owner exists and `isWorkspaceManifest(ownerManifest)`:
  - Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
  - Sets the excluded for root to `new Set<string>([genDir, ...memberDirs.map((d) => path.resolve(d))])`.
  - Sets the workspace pkgs to an empty list.
  - Sets the seen pkgs to whether `new Set<string>()`.
  - Sets the add package to `(manifestPath: string) => { const pkg = readRawCargoPackageName(manifestPath); if (…`.
  - Calls `readRawCargoPackageName(ownerManifest)`.
  - If the root package exists and `dirHasKaniHarnesses(ownerDir, excludedForRoot)`, calls `addPkg(ownerManifest)`.
  - Walks through each member directory in the member dirs:
    - If `dirHasKaniHarnesses(memberDir)`, calls `addPkg(path.join(memberDir, "Cargo.toml"))`.
  - Walks through each package in the workspace pkgs:
    - Appends `{ args: ["kani", "-p", pkg], label: pkg }` to the invocations.
  - If the has gen exists and `!isGenInWorkspace(ownerDir, ownerManifest)` and `dirHasKaniHarnesses(genDir)`, appends `{ args: ["kani", "--manifest-path", genManifest], label: re…` to the invocations.
  - Returns the invocations.
- If the has owner exists and `dirHasKaniHarnesses(ownerDir, new Set([genDir]))`, appends `{ args: ["kani", "--manifest-path", ownerManifest], label: …` to the invocations.
- If the has gen exists and `dirHasKaniHarnesses(genDir)`, appends `{ args: ["kani", "--manifest-path", genManifest], label: re…` to the invocations.
- Returns the invocations.

*Source: [rust.ts:596–645](../../../../../packages/vibestack/src/targets/rust.ts#L596-L645)*

### `runKaniOrVerusVerify(opts)`

*Takes `opts` (`{ readonly mode: "kani" | "verus"; readonly req: VerifyRequ…`); asynchronously returns `Promise<StageOutcome>`.*

- Sets `{ mode, req, kept, allowMissingLocally,…` to the opts.
- When the mode is "kani":
  - When `!findRustBin("cargo-kani")`:
    - Sets the strict to whether the allow missing locally is missing or `Boolean(process.env.CI)`.
    - Returns `{ ok: !strict, summary: strict ? "cargo-kani is not installed" : "Kani skipped (not insta…`.
  - Returns `{ ok: false, summary: "no Kani harnesses (#[cfg(kani)] / #[kani::proof]) found", detail: …` if the kani invocations is set and the kani invocations is empty.
  - Sets the runs to `kaniInvocations ?? [{ args: kaniArgs, label: "" }]`.
  - Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
  - Calls `readRawCargoPackageName(genManifest)`.
  - Sets the generated run to `({ args }: KaniInvocation) => args.includes(genManifest) || Boolean(pkg && args.inc…`.
  - Calls `runs.some(generatedRun)`.
  - Sets the expected to `opts.kaniOrigins ?? (generated ? rustKaniOrigins(req.ownerDir, req.models) : new Ma…`.
  - Returns `{ ok: false, summary: "Kani did not select the generated crate", detail: "Check the Cargo…` if the generated is missing and `expected.size`.
  - Sets the bounds to `generated ? ' Generated harnesses check initialization, single transitions and laws…`.
  - Sets the cached to whether the kept exists and `recall<number>(req.memory, kept)`.
  - Returns `{ ok: true, summary: `Kani verified ${cached} harnesses (cached).${bounds}`, detail: "", …` if the cached exists and `Number.isSafeInteger(cached)` and the cached is at least `Math.max(expected.size, runs.length)`.
  - Sets the labels to an empty list.
  - Sets the verified to 0.
  - Walks through each inv in the runs:
    - Calls `inv.args.indexOf("--manifest-path")`.
    - Sets the directory to the request's owner directory when the manifest index is below 0, otherwise `path.dirname(inv.args[manifestIndex + 1]!)`.
    - Calls `path.join(dir, "Cargo.lock")`.
    - Sets the locked to `fileDigestIfExists(lock)` when `req.frozen`, otherwise nothing (`undefined`).
    - When `req.frozen`:
      - If the locked is missing, delegates to `missingFrozenCargoLockOutcome(path.relative(req.ownerDir, lock))`.
      - Awaits `runCargoCommand(["tree", "--locked", "--depth", "0", ...inv.args.slice(1)], req.ownerDi…`.
      - Returns `{ ok: false, summary: "Cargo.lock validation failed before Kani", detail: tree.output, ca…` if the tree's ok is missing.
    - Sets the arguments to `[...inv.args, "--output-format", "terse"]`.
    - Awaits `runCargoCommand(args, req.ownerDir, undefined, req.memory.actionSignal)`.
    - Returns `{ ok: false, summary: "Kani changed Cargo.lock under --frozen", detail: r.output, cacheab…` if the locked exists and the locked is not `fileDigestIfExists(lock)`.
    - When the r's ok is missing:
      - Calls `[...r.output.matchAll(/^Verification failed for - (\S+)\s*$/gm)] .map((match) => match[…`.
      - Calls `failures.map((name) => `${expected.get(name)}\n cargo kani --manifest-path gen/Cargo.to…`.
      - Returns `{ ok: false, summary: inv.label ? `Kani verification failed (${inv.label})` : "Kani verif…`.
    - Calls `/^Complete - ([1-9]\d*) successfully verified harnesses, 0 failures, (\d+) total\.$/m.e…`.
    - Returns `{ ok: false, summary: `Kani did not confirm any complete proof run${inv.label ? ` (${inv.…` if the summary is missing or `summary[1]` is not `summary[2]`.
    - When `generatedRun(inv)` and `expected.size`:
      - Sets the checked to `new Set([...r.output.matchAll(/^(?:Thread \d+: )?Checking harness (\S+)\.\.\.$/gm)]…`.
      - Calls `[...expected].filter(([name]) => !checked.has(name))`.
      - Returns `{ ok: false, summary: "Kani did not confirm every generated proof", detail: [ "Remove har…` if `missing.length` or `Number(summary[1])` is below the expected's size.
    - Updates `verified += Number(summary[1])`.
    - If `inv.label`, appends its label to the labels.
  - If the kept exists, calls `store(req.memory, kept, verified)`.
  - Returns `{ ok: true, summary: `Kani verified ${verified} harnesses${labels.length ? ` (${labels.jo…`.
- Calls `findRustBin("verus")`.
- When the verus exe is missing:
  - Sets the strict to whether the allow missing locally is missing or `Boolean(process.env.CI)`.
  - Returns `{ ok: !strict, summary: strict ? "verus is not installed" : "Verus skipped (not installed…`.
- Calls `resolveVerusTargetFiles(req.ownerDir)`.
- Returns `{ ok: false, summary: "no src/lib.rs or src/main.rs found for Verus verification", detail…` if the target files is empty.
- Sets the cached to whether the kept exists and `recall<number>(req.memory, kept)`.
- Returns `{ ok: true, summary: `Verus verified ${cached} functions (cached)`, detail: "", cacheable…` if the cached exists and `Number.isSafeInteger(cached)` and the cached exceeds 0.
- Sets the verified to 0.
- Walks through each target file in the target files:
  - Sets the arguments to `["--crate-type=lib", targetFile]` when `path.basename(targetFile)` is "lib.rs", otherwise `[target…`.
  - Awaits `exec(verusExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Calls ``${result.stdout}\n${result.stderr}`.trim()`.
  - Sets the count to `/^verification results:: ([1-9]\d*) verified, 0 errors$/m.exec(detail)?.[1]`.
  - When the result's status is not 0 or `result.stopped` or the count is missing:
    - Sets the reason to "verification failed" when the result's status is not 0 or `result.stopped`, otherwise did not confirm an….
    - Sets the hint to whether the count is missing and the result's status is 0 and `!result.stopped ? "Include proof functions in a ve…`.
    - Returns `{ ok: false, summary: `Verus ${reason} (${path.relative(req.ownerDir, targetFile)})`, det…`.
  - Updates `verified += Number(count)`.
- If the kept exists, calls `store(req.memory, kept, verified)`.
- Returns `{ ok: true, summary: `Verus verified ${verified} functions`, detail: "", cacheable: true }`.

*Source: [rust.ts:647–807](../../../../../packages/vibestack/src/targets/rust.ts#L647-L807)*

### `isRustAuditOfflineSkip(output)`

*Takes `output` (`string`); returns `boolean`.*

Returns whether `!RUST_ADVISORY_RE.test(output)` and `RUST_AUDIT_OFFLINE_RE.test(output)`.

*Source: [rust.ts:812–814](../../../../../packages/vibestack/src/targets/rust.ts#L812-L814)*

### `runRustAdvisoryTool(bin, args, ownerDir, summary, required, signal?)`

*Takes `bin` (`string`), `args` (`string[]`), `ownerDir` (`string`), `summary` (`string`), `required` (`boolean`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<StageOutcome | undefined>`.*

Awaits `exec(bin, args, ownerDir, process.env, undefined, signal)`, calls ``${r.stdout}\n${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()`, and returns `{ ok: false, summary, detail: out, cacheable: false }` when the r's status is not 0 or `r.stopped` and the required exists or `!isRustAuditOfflineSkip(out)`, otherwise returns nothing (`undefined`).

*Source: [rust.ts:816–830](../../../../../packages/vibestack/src/targets/rust.ts#L816-L830)*

### `runRustAuditCheck(ownerDir, signal?, opts?)`

*Takes `ownerDir` (`string`), optional `signal` (`AbortSignal`), and optional `opts` (`{ readonly required?: boolean; readonly requireDeny?: boole…`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `Boolean(opts.required)`.
- Calls `Boolean(opts.requireDeny)`.
- Calls `findRustBin("cargo-audit")`.
- Calls `findRustBin("cargo-deny")`.
- Returns `{ ok: false, summary: "cargo-deny is required by deny.toml but not installed", detail: "I…` if the require deny exists and the deny bin is missing.
- Returns `{ ok: false, summary: "cargo-audit or cargo-deny is required but neither is installed", d…` if the required exists and the audit bin is missing and the deny bin is missing.
- When the audit bin exists:
  - Sets the arguments to `["audit", ...(process.env.VIBESTACK_OFFLINE ? ["--no-fetch"] : [])]`.
  - Awaits `runRustAdvisoryTool(auditBin, args, ownerDir, "Rust crate failed cargo audit", required…`.
  - Returns the failure if the failure exists.
- When the deny bin exists and the audit bin is missing or the require deny exists or `fs.existsSync(path.join(ownerDir, "deny.toml"))`:
  - Sets the arguments to `["deny", "check", "advisories", ...(process.env.VIBESTACK_OFFLINE ? ["--offline"] :…`.
  - Awaits `runRustAdvisoryTool(denyBin, args, ownerDir, "Rust crate failed cargo deny check adviso…`.
  - Returns the failure if the failure exists.
- Returns nothing (`undefined`).

*Source: [rust.ts:832–872](../../../../../packages/vibestack/src/targets/rust.ts#L832-L872)*

### `buildRustTestEnv(mode)`

*Takes `mode` (`TestProfile`).*

Returns nothing (`undefined`) when the mode is not "nightly", otherwise returns whether `{ VIBESTACK_NIGHTLY: "1", PROPTEST_CASES: process.env.PROPTEST_CASES || NIGHTLY_PROPTEST_…`.

*Source: [rust.ts:874–880](../../../../../packages/vibestack/src/targets/rust.ts#L874-L880)*

### `appendRustWorkerArgs(args, isNextest, maxWorkers)`

*Takes `args` (`string[]`), `isNextest` (`boolean`), and `maxWorkers` (`number | undefined`).*

- Returns if the maximum workers is missing or `!Number.isInteger(maxWorkers)` or the maximum workers is below 1.
- Sets the cap to `(raw: string | undefined, automatic?: string) => { if (raw === undefined || raw ===…`.
- Calls `cap(process.env.CARGO_BUILD_JOBS, "default")`.
- Sets the tests to `cap(process.env.NEXTEST_TEST_THREADS, "num-cpus")` when the is nextest exists, otherwise `cap(process.env.RUS…`.
- If the builds exists, appends isNextest ? "--build-jobs" : "-j to the arguments.
- When the tests exists:
  - When the is nextest exists:
    - Appends "--test-threads" to the arguments.
  - Otherwise:
    - Appends "--" to the arguments.

*Source: [rust.ts:882–899](../../../../../packages/vibestack/src/targets/rust.ts#L882-L899)*

### `missingFrozenCargoLockOutcome(lockLabel?)`

*Takes optional `lockLabel` (`string`); returns `StageOutcome`.*

Returns `{ ok: false, summary: `${lockLabel} is missing under --frozen`, detail: `Generate and com…`.

*Source: [rust.ts:901–908](../../../../../packages/vibestack/src/targets/rust.ts#L901-L908)*

### `typecheckRustOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolveRustManifests(req.ownerDir)`.
- Returns nothing (`undefined`) if the has owner is missing and the has gen is missing.
- Calls `Boolean(req.frozen)`.
- Calls `isFormatSkipped(req.owner.stages)`.
- Sets the skip audit to req.owner.stages.audit === "skip.
- Sets the audit required to !skipAudit && req.owner.stages.verify === "audit.
- Calls `fs.existsSync(path.join(req.ownerDir, "deny.toml"))`.
- Sets the has cargo lock to whether the has owner exists and `fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
- If the frozen exists and the has owner exists and the has cargo lock is missing, delegates to `missingFrozenCargoLockOutcome()`.
- Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…` if the audit required exists and the has owner exists and the has cargo lock is missing.
- Sets the use locked to whether the frozen exists and the has cargo lock exists.
- Sets the live audit to whether the skip audit is missing and the has cargo lock exists and `Boolean(auditRequired || hasDenyToml || findRustBin("…`.
- Sets the audit to `() => liveAudit ? runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { requir…`.
- Sets the fmt arguments to `resolveUserCargoFmtArgs(req.ownerDir, ownerManifest)` when the skip format is missing and the has owner exists, otherwise `un…`.
- Awaits `fingerprintRust(req.ownerDir, "types")`.
- Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && fp.extra.clippy && (!fmtArgs || …`.
- Calls `rustInputs(req.ownerDir, "types", "normal")`.
- Sets the kept to whether the identified exists and `inputs.key ? await entry(req.root, "types", req.dirPrefix, { format: …`.
- Sets the success to `() => rustOutcome({ ok: true, summary: "Rust crate passes policy lint and cargo cli…`.
- Returns `(await audit()) ?? success()` if the kept exists and `recall<boolean>(req.memory, kept)`.
- Sets the target flags to `[ ...(hasOwner ? (isWorkspaceManifest(ownerManifest) ? ["--workspace"] : ["--manife…`.
- Returns `{ ok: false, summary: "rustfmt is not installed", detail: "Install rustfmt with `rustup c…` if the fmt arguments exists and `!findRustBin("rustfmt")`.
- Calls `ensureClippyConfDir(req.root, req.ownerDir)`.
- Calls `hasRustLibTarget(req.ownerDir, ownerManifest, hasOwner, hasGen)`.
- Runs `policyLintStageFailure(req.ownerDir, "rust")` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `runStrictCargoClippy({ targetFlags, ownerDir: req.ownerDir,…` and `audit()` concurrently.
- Returns the policy failure if the policy failure exists.
- Returns `{ ok: false, summary: "Rust crate failed cargo fmt --check", detail: fmtRes.output, cache…` if the fmt response exists and the fmt response's ok is missing.
- Returns the clippy failure if the clippy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns `auditFailure ?? success()`.

*Source: [rust.ts:910–1003](../../../../../packages/vibestack/src/targets/rust.ts#L910-L1003)*

### `rustTestSubcommand()`

*Returns `string[]`.*

Returns `findRustBin("cargo-nextest") ? ["nextest", "run", "--no-tests=warn"] : ["test"]`.

*Source: [rust.ts:1005–1007](../../../../../packages/vibestack/src/targets/rust.ts#L1005-L1007)*

### `rustTestEvidence(output, nextest)`

*Takes `output` (`string`) and `nextest` (`boolean`); returns `{ passed: any; names: Set<any>; }`.*

- Calls `stripVTControlCharacters(output)`.
- Sets the result to `/^ *Summary +\[[^\]]+\] +\d+ tests? run: (\d+) passed\b/gm` when the nextest exists, otherwise `/^test resul…`.
- Calls `[...plain.matchAll(result)].reduce((n, m) => n + Number(m[1]), 0)`.
- Sets the names to `/^ *(?:PASS|LEAK|FLAKY(?: \d+\/\d+)?|TRY \d+ PASS) +\[.*\] .+ (\w+)$/gm` when the nextest exists, otherwise `…`.
- Returns `{ passed, names: new Set([...plain.matchAll(names)].map((m) => m[1])) }`.

*Source: [rust.ts:1009–1019](../../../../../packages/vibestack/src/targets/rust.ts#L1009-L1019)*

### `rustProjectTests(ownerDir, files, properties)`

*Takes `ownerDir` (`string`), `files` (`ReadonlySet<string>`), and `properties` (`readonly string[]`); returns `{ authored: boolean; collision: boolean; }`.*

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Sets the authored to false.
- Sets the collision to false.
- Walks through each file in the files:
  - When `!(path.resolve(file).startsWith(genPrefix))`:
    - Calls `fs.readFileSync(file, "utf8")`.
    - If the authored is missing and `text.includes("test")`, updates the authored to `/#\s*\[\s*(?:\w+::)*(?:test|rstest|test_case|proptest)\s*[\…`.
    - If the collision is missing, updates the collision to `properties.some((name) => text.includes(name))`.
    - If the authored exists and the collision exists or the properties' length is missing, exits the loop.
- Returns `authored` and `collision`.

*Source: [rust.ts:1021–1033](../../../../../packages/vibestack/src/targets/rust.ts#L1021-L1033)*

### `testRustOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolveRustManifests(req.ownerDir)`.
- Sets the wants proptest to whether the request's owner faces proptest is not false.
- Calls `path.join(req.ownerDir, "gen", "tests", "properties.rs")`.
- Sets the has gen props to whether the has gen exists and the wants proptest exists and `fs.existsSync(propertyFile)`.
- Returns nothing (`undefined`) if the has owner is missing and the has gen props is missing.
- Calls `Boolean(req.frozen)`.
- Sets the has cargo lock to whether the has owner exists and `fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
- If the frozen exists and the has owner exists and the has cargo lock is missing, delegates to `missingFrozenCargoLockOutcome()`.
- Sets the use locked to whether the frozen exists and the has cargo lock exists.
- Calls `buildRustTestEnv(req.mode)`.
- Calls `rustTestSubcommand()`.
- Sets the is nextest to subcmd[0] === "nextest.
- Awaits `fingerprintRust(req.ownerDir, "tests")`.
- Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && (!isNextest || fp.extra.nextest))`.
- Calls `rustInputs(req.ownerDir, "tests", req.mode)`.
- Sets the key to the inputs' key.
- Sets the kept to `!req.fresh && identified && key ? await withTestsTools(false, () => entry(req.root,…`.
- Sets the cached to whether the kept exists and `recall<number>(req.memory, kept)`.
- If the cached exists and `Number.isSafeInteger(cached)` and the cached exceeds 0, delegates to `rustOutcome({ ok: true, summary: `Rust tests pass (cached, ${cached} passed)`, detail: …`.
- Sets the is workspace to whether the has owner exists and `isWorkspaceManifest(ownerManifest)`.
- Sets the gen included in workspace to whether the is workspace exists and `isGenInWorkspace(req.ownerDir, ownerManifest)`.
- Sets the has doctests to whether the has owner exists and `workspaceHasDoctests(req.ownerDir, inputs.files)`.
- Sets the properties to `hasGenProps ? [...fs.readFileSync(propertyFile, "utf8").matchAll(/#\[test\]\s*fn (\…`.
- Calls `rustProjectTests(req.ownerDir, inputs.code, genIncludedInWorkspace ? properties : [])`.
- Sets the separate to whether `project.collision` and `readRawCargoPackageName(genManifest)`.
- Returns `{ ok: false, summary: "Cannot identify the generated property test package", detail: "Rer…` if `project.collision` and the separate is missing.
- Sets the authored to 0.
- Sets the confirmed to whether `new Set<string>()`.
- Sets the count to `(output: string, generated: boolean) => { const { passed, names } = rustTestEvidenc…`.
- When the has owner exists:
  - Sets the arguments to `[...subcmd, "--workspace"]` when the is workspace exists, otherwise `[...subcmd, "--manifest-path", ownerMani…`.
  - If the separate exists, appends "--exclude" to the arguments.
  - If the use locked exists, appends "--locked" to the arguments.
  - If the is nextest is missing and the has doctests is missing, appends "--all-targets" to the arguments.
  - If the is nextest exists and the gen included in workspace exists, appends "--status-level" to the arguments.
  - Calls `appendRustWorkerArgs(args, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(args, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns `{ ok: false, summary: "Rust tests failed", detail: r.output, cacheable: false }` if the r's ok is missing.
  - Calls `count(r.output, genIncludedInWorkspace && !separate)`.
  - When the is nextest exists and the has doctests exists:
    - Sets the doc arguments to `["test", "--workspace", "--doc"]` when the is workspace exists, otherwise `["test", "--manifest-path", ownerM…`.
    - If the use locked exists, appends "--locked" to the doc arguments.
    - Calls `appendRustWorkerArgs(docArgs, false, req.maxWorkers)`.
    - Awaits `runCargoCommand(docArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
    - Returns `{ ok: false, summary: "Rust doctests failed", detail: docRes.output, cacheable: false }` if the doc response's ok is missing.
    - Updates `authored += rustTestEvidence(docRes.output, false).passed`.
- When the has gen props exists and the gen included in workspace is missing or the separate exists:
  - Sets the has gen lock to the has cargo lock when the gen included in workspace exists, otherwise `fs.existsSync(path.join(req.ownerDir, "gen"…`.
  - If the frozen exists and the has gen lock is missing, delegates to `missingFrozenCargoLockOutcome("gen/Cargo.lock")`.
  - Sets the gen arguments to whether `[...subcmd, "--manifest-path", genManifest, ...(frozen && hasGenLock ? ["--locked"]…`.
  - When the separate is missing:
    - Appends "--test" to the gen arguments.
  - Otherwise:
    - If the is nextest is missing and the has doctests is missing, appends "--all-targets" to the gen arguments.
  - If the is nextest exists, appends "--status-level" to the gen arguments.
  - Calls `appendRustWorkerArgs(genArgs, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(genArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns `{ ok: false, summary: "Rust generated property tests failed", detail: propRes.output, cac…` if the property response's ok is missing.
  - Calls `count(propRes.output, true)`.
- When the has gen props exists and the properties' length is missing or the confirmed's size is not the properties' length:
  - Calls `properties.filter((name) => !confirmed.has(name))`.
  - Returns `{ ok: false, summary: "Rust did not confirm every generated property test", detail: `Chec…`.
- Sets the passed to `authored + confirmed.size`.
- Returns `{ ok: false, summary: "Rust did not confirm execution of project tests", detail: "Check f…` if the authored is below 0 or the passed is missing or the authored is missing and the has owner exists and `project.authored`.
- If the kept exists, calls `store(req.memory, kept, passed)`.
- Delegates to `rustOutcome({ ok: true, summary: `Rust tests pass${isNextest ? (hasDoctests ? " (nextes…`.

*Source: [rust.ts:1035–1152](../../../../../packages/vibestack/src/targets/rust.ts#L1035-L1152)*

### `verifyRustOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Sets the mode to the request's owner stages verify.
- Returns nothing (`undefined`) if the mode is not "kani" and the mode is not "verus" and the mode is not "audit".
- When the mode is "audit":
  - Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…` if `!fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
  - Awaits `runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { required: true, requireDeny:…`.
  - Returns the failure when the failure exists, otherwise returns `{ ok: true, summary: "Rust advisories verified", detail: "", cacheable: false }`.
- Awaits `fingerprintRust(req.ownerDir, mode)`.
- Calls `Boolean(fp.extra?.[mode] && (mode !== "kani" || (fp.extra.cargo && fp.version !== "unkn…`.
- Calls `rustInputs(req.ownerDir, "types", "normal")`.
- Sets the kani invocations to `resolveKaniTargetInvocations(req.ownerDir)` when the mode is "kani", otherwise nothing (`undefined`).
- Sets the kani origins to `rustKaniOrigins(req.ownerDir, req.models)` when the mode is "kani", otherwise nothing (`undefined`).
- Sets the kept to whether the identified exists and `inputs.key ? await entry(req.root, "action", `rust-verify:${req.dirPr…`.
- Calls `path.join(req.ownerDir, "Cargo.toml")`.
- Sets the kani arguments to whether `fs.existsSync(ownerManifest)` and `isWorkspaceManifest(ownerManifest) ? ["kani", "--wo…`.
- Awaits `runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: false, kaniArgs, kaniInvoc…`.
- Delegates to `rustOutcome(result, inputs, identified)`.

*Source: [rust.ts:1154–1196](../../../../../packages/vibestack/src/targets/rust.ts#L1154-L1196)*

### `rustTarget`

*Returns `TargetBackend`.*

Sets the rust target to `{ id: "rust", label: "Rust", mode: "native-core", extensions: RUST_EXTENSIONS, mani…`.

*Source: [rust.ts:1198–1216](../../../../../packages/vibestack/src/targets/rust.ts#L1198-L1216)*
