# rust.ts

*Source: [packages/vibestack/src/targets/rust.ts](../../../../../packages/vibestack/src/targets/rust.ts) · TypeScript · rev `dcd1f5c6868d`*

## Data Shapes & Contracts

### `KaniInvocation` *(Data Shape)* · [rust.ts:591–594](../../../../../packages/vibestack/src/targets/rust.ts#L591-L594)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **args** | list of text | required, read-only |
| **label** | text | required, read-only |

## Behavior

### `isRustFile(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name ends with ".rs" or the rust config files (`RUST_CONFIG_FILES`) already contains the name.

*Source: [rust.ts:95](../../../../../packages/vibestack/src/targets/rust.ts#L95)*

### `isRustTestFile(relPosixPath)`

*Takes `relPosixPath` (text); returns yes/no flag.*

Returns whether `/(?:^|\/)tests\/.*\.rs$/.test(relPosixPath)` or `/_test\.rs$/.test(relPosixPath)`.

*Source: [rust.ts:97–99](../../../../../packages/vibestack/src/targets/rust.ts#L97-L99)*

### `cargoExtraDirs()`

*Returns list of text.*

Returns `[path.join(process.env.CARGO_HOME || path.join(os.homedir(), ".cargo"), "bin"), path.join…`.

*Source: [rust.ts:101–103](../../../../../packages/vibestack/src/targets/rust.ts#L101-L103)*

### `findRustBin(name)`

*Takes `name` (text); returns optional text.*

Delegates to `findBinaryIn(name, cargoExtraDirs())`.

*Source: [rust.ts:105–107](../../../../../packages/vibestack/src/targets/rust.ts#L105-L107)*

### `resolveUserCargoFmtArgs(ownerDir, ownerManifest)`

*Takes `ownerDir` (text) and `ownerManifest` (text); returns optional list of text.*

```mermaid
flowchart TD
    s1(["resolveUserCargoFmtArgs"])
    s2{"the owner manifest is not a workspace manif…?"}
    s1 --> s2
    s3["Return [fmt, --manifest-path, ownerManifest…"]
    s2 -- "Yes" --> s3
    s4["Resolves path from ownerDir / gen"]
    s2 --> s4
    s5["parseWorkspaceMemberDirs(ownerDir, ownerManif…"]
    s4 --> s5
    s6{"the members is empty?"}
    s5 --> s6
    s7["Return [fmt, --all, --, --check]"]
    s6 -- "Yes" --> s7
    s8["Set user members"]
    s6 --> s8
    s9{"readRawCargoPackageName(ownerManifest)?"}
    s8 --> s9
    s10["userMembers.add(path.resolve(ownerDir))"]
    s9 -- "Yes" --> s10
    s11{"the user members' size is 0?"}
    s9 --> s11
    s12["Return undefined"]
    s11 -- "Yes" --> s12
    s13["Filters [...userMembers] .map((d) = readRawCa…"]
    s11 --> s13
    s14{"the pkgs is empty?"}
    s13 --> s14
    s15["Return [fmt, --all, --, --check]"]
    s14 -- "Yes" --> s15
    s16(["Return [fmt, --check, ...pkgs.flatMap((pkg…"])
    s14 --> s16
```

- Returns `["fmt", "--manifest-path", ownerManifest, "--", "--check"]` if the owner manifest is not a workspace manifest.
- Resolves path from `ownerDir` / `"gen"`.
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
- Returns `["fmt", "--all", "--", "--check"]` if the members is empty.
- Sets the user members to `new Set(members.filter((d) => path.resolve(d) !== genDir))`.
- If `readRawCargoPackageName(ownerManifest)`, calls `userMembers.add(path.resolve(ownerDir))`.
- Returns nothing (`undefined`) if the user members' size is 0.
- Filters `[...userMembers]
    .map((d) => readRawCargoPackageName(path.join(d, "Cargo.toml")))` to items `(name): name is string => Boolean(name)`.
- Returns `["fmt", "--all", "--", "--check"]` when the pkgs is empty, otherwise returns `["fmt", "--check", ...pkgs.flatMap((pkg) => ["-p", pkg])]`.

*Source: [rust.ts:111–128](../../../../../packages/vibestack/src/targets/rust.ts#L111-L128)*

### `ensureClippyConfDir(root, ownerDir)`

*Takes `root` (text) and `ownerDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["ensureClippyConfDir"])
    s2["Set user content"]
    s1 --> s2
    s3["For each name in [clippy.toml, .clippy.toml]"]
    s2 --> s3
    s4["For each key in CLIPPY_TEST_ALLOW_KEYS"]
    s3 --> s4
    s5["Maps each item of CLIPPY_TEST_ALLOW_KEYS .fil…"]
    s4 --> s5
    s6{"!/^\s*too-many-lines-threshold\s*=/m.test(u…?"}
    s5 --> s6
    s7["Appends too-many-lines-threshold = ${CLIPPY…"]
    s6 -- "Yes" --> s7
    s8["Set merged"]
    s6 --> s8
    s9["Builds path from cacheDirectory(root) / clipp…"]
    s8 --> s9
    s10["Builds path from confDir / clippy.toml"]
    s9 --> s10
    s11["Set existing"]
    s10 --> s11
    s12{"the existing is not the merged?"}
    s11 --> s12
    s13["writeWhole(confFile, merged)"]
    s12 -- "Yes" --> s13
    s14(["Return confDir"])
    s12 --> s14
```

- Sets the user content to "".
- Walks through each name in `["clippy.toml", ".clippy.toml"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(candidate)`:
    - Tries to updates the user content to `fs.readFileSync(candidate, "utf8")`; if that fails, returns nothing (`undefined`).
    - Exits the loop.
- Walks through each key in the clippy test allow keys (`CLIPPY_TEST_ALLOW_KEYS`):
  - Returns nothing (`undefined`) if `new RegExp(`^\\s*${key}\\s*=\\s*false\\b`, "m").test(userContent)`.
- Maps each item of `CLIPPY_TEST_ALLOW_KEYS
    .filter((key) => !new RegExp(`^\\s*${key}\\s*=`, "m").test(userContent))` ((key) => `${key} = true`).
- If `!/^\s*too-many-lines-threshold\s*=/m.test(userContent)`, appends ``too-many-lines-threshold = ${CLIPPY_MAX_LINES_THRESHOLD}`` to the missing lines.
- Sets the merged to `userContent ? `${userContent.trimEnd()}\n${missingLines.length ? `${missingLines.jo…`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the existing to `fs.readFileSync(confFile, "utf8")` when `fs.existsSync(confFile)`, otherwise nothing (`undefined`).
- If the existing is not the merged, calls `writeWhole(confFile, merged)`.
- Returns the conf directory.

*Source: [rust.ts:130–162](../../../../../packages/vibestack/src/targets/rust.ts#L130-L162)*

### `workspaceHasDoctests(ownerDir, files?)`

*Takes `ownerDir` (text) and optional `files` (list of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["workspaceHasDoctests"])
    s2["Set gen prefix"]
    s1 --> s2
    s3["For each file in files"]
    s2 --> s3
    s4(["Return false"])
    s3 --> s4
```

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Walks through each file in the files:
  - When the file ends with ".rs":
    - Resolves path from `file`.
    - When `!(abs.startsWith(genPrefix))`:
      - Calls `path.relative(ownerDir, abs).replaceAll(path.sep, "/")`.
      - When `!(isRustTestFile(rel))`:
        - Tries to returns true if `/^\s*\/\/[/!]\s*```/m.test(fs.readFileSync(abs, "utf8"))`; if that fails, skips to the next iteration.
- Returns false.

*Source: [rust.ts:164–179](../../../../../packages/vibestack/src/targets/rust.ts#L164-L179)*

### `packageHasLibTarget(pkgDir)`

*Takes `pkgDir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["packageHasLibTarget"])
    s2{"fs.existsSync(path.join(pkgDir, src, lib.rs…?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["Builds path from pkgDir / Cargo.toml"]
    s2 --> s4
    s5{"!fs.existsSync(manifestPath)?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Returns true if `fs.existsSync(path.join(pkgDir, "src", "lib.rs"))`.
- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(manifestPath)`.
- Tries to delegates to `/^\s*\[lib\]/m.test(fs.readFileSync(manifestPath, "utf8"))`; if that fails, returns false.

*Source: [rust.ts:181–190](../../../../../packages/vibestack/src/targets/rust.ts#L181-L190)*

### `hasRustLibTarget(ownerDir, ownerManifest, hasOwner, hasGen)`

*Takes `ownerDir` (text), `ownerManifest` (text), `hasOwner` (yes/no flag), and `hasGen` (yes/no flag); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasRustLibTarget"])
    s2{"the has owner is missing?"}
    s1 --> s2
    s3["Return hasGen && packageHasLibTarget(path.j…"]
    s2 -- "Yes" --> s3
    s4{"packageHasLibTarget(ownerDir)?"}
    s2 --> s4
    s5["Return true"]
    s4 -- "Yes" --> s5
    s6{"the owner manifest is not a workspace manif…?"}
    s4 --> s6
    s7["Return false"]
    s6 -- "Yes" --> s7
    s8["parseWorkspaceMemberDirs(ownerDir, ownerManif…"]
    s6 --> s8
    s9["Checks whether any item in members matches ((…"]
    s8 --> s9
```

- Returns whether the has gen exists and `packageHasLibTarget(path.join(ownerDir, "gen"))` if the has owner is missing.
- Returns true if `packageHasLibTarget(ownerDir)`.
- Returns false if the owner manifest is not a workspace manifest.
- Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
- Checks whether any item in the members satisfies `packageHasLibTarget(memberDir)`.

*Source: [rust.ts:192–198](../../../../../packages/vibestack/src/targets/rust.ts#L192-L198)*

### `collectRustFiles(dir, kind, cwd?)`

*Takes `dir` (text), `kind` ("types", "tests", "driver", or "explore"), and optional `cwd` (text); returns `{ files: string[]; code: Set<string>; extraFiles: string[]; environment: string; unresolved: string | undefined; }`.*

```mermaid
flowchart TD
    s1(["collectRustFiles"])
    s2["Set keep(file)"]
    s1 --> s2
    s3["Set unresolved"]
    s2 --> s3
    s4["Filters collectOwnerFiles(dir, SKIP_DIRS, isR…"]
    s3 --> s4
    s5["Set collected"]
    s4 --> s5
    s6["Set assets"]
    s5 --> s6
    s7["Set code"]
    s6 --> s7
    s8["For each file in code"]
    s7 --> s8
    s9["Set checkCargoConfig(baseDir)"]
    s8 --> s9
    s10["checkCargoConfig(dir)"]
    s9 --> s10
    s11["Builds path from dir / Cargo.toml"]
    s10 --> s11
    s12{"fs.existsSync(manifestPath) and the manifes…?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14["For each file in collected"]
    s12 --> s14
    s15["rustSettingsFiles(cwd, kind === tests)"]
    s14 --> s15
    s16["For each file in settings"]
    s15 --> s16
    s17["rustEnvironment(settings, kind === tests)"]
    s16 --> s17
    s18(["Return { files: [...collected].sort((a, b)…"])
    s17 --> s18
```

- Helper **`keep(file)`:**
  - Returns true if the kind is "types" or the kind is "tests".
  - Calls `path.relative(dir, file).replaceAll(path.sep, "/")`.
  - Returns whether the direction is not a rust test file and `(kind !== "explore" || !/(?:^|\/)(?:bin\/driver[^/]*\.rs$|test\/)…`.
- Sets the unresolved to nothing (`undefined`).
- Filters `collectOwnerFiles(dir, SKIP_DIRS, isRustFile, [], (file) => {
    if (keep(file)) unresolved ??= `cannot safely track Rust symlink ${path.relative(dir, file)}`;
  })` (keep).
- Sets the collected to `new Set(sources)`.
- Sets the assets to `new Set<string>()`.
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
- Helper **`checkCargoConfig(baseDir)`:**
  - Walks through each direction in `[".cargo/config.toml", ".cargo/config"]`:
    - Builds a temporary path alongside the destination.
    - If `fs.existsSync(candidate)`, adds the candidate to the collected.
- Calls `checkCargoConfig(dir)`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(manifestPath)` and the manifest path is a workspace manifest:
  - Walks through each member directory in `parseWorkspaceMemberDirs(dir, manifestPath)`:
    - Calls `checkCargoConfig(memberDir)`.
- Walks through each file in the collected:
  - If the code does not contain the file, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustSettingsFiles(cwd, kind === "tests")`.
- Walks through each file in the settings:
  - If the collected does not contain the file and `/^config(?:\.toml)?$/.test(path.basename(file))`, updates `unresolved ??= untrackedRustInput(dir, file)`.
- Calls `rustEnvironment(settings, kind === "tests")`.
- Returns an object containing `files` and `code`.

*Source: [rust.ts:200–249](../../../../../packages/vibestack/src/targets/rust.ts#L200-L249)*

### `rustEnvironment(files, tests)`

*Takes `files` (list of text) and `tests` (yes/no flag); returns text.*

Transforms each item of the files, then delegates to `digest(JSON.stringify([targetEnvironment("rust", tests), settings]))`.

*Source: [rust.ts:251–254](../../../../../packages/vibestack/src/targets/rust.ts#L251-L254)*

### `rustFastStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Calls `collectRustFiles(ownerDir, "tests")`.
- Sets the non gen to an empty list.
- Sets the gen files to an empty list.
- Walks through each file in the all files:
  - When `path.resolve(file).startsWith(genPrefix)`:
    - Appends the file to the gen files.
  - Otherwise:
    - Appends the file to the non gen.
- Transforms each item of the rust bins (`RUST_BINS`).
- Returns `[ ["env:rust", environment], ...computeOwnerFastStamps(root, nonGen, clock, bins), ...com…`.

*Source: [rust.ts:256–271](../../../../../packages/vibestack/src/targets/rust.ts#L256-L271)*

### `rustInputs(ownerDir, kind, mode)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), and `mode` (`TestProfile`); returns `{ key: string | undefined; files: string[]; code: Set<string>; extraFiles: string[]; unresolved: string | undefined; }`.*

Calls `collectRustFiles(ownerDir, kind)`, sets the key to nothing (`undefined`) when the unresolved exists, otherwise `computeOwnerFingerprint(ownerDir, files, `rust-v6:${enviro…`, and returns `key`, `files`, `code`, `extraFiles`, and `unresolved`.

*Source: [rust.ts:273–277](../../../../../packages/vibestack/src/targets/rust.ts#L273-L277)*

### `rustExploreFingerprint(ownerDir, mode)`

*Takes `ownerDir` (text) and `mode` (`TestProfile`); returns optional text.*

Calls `collectRustFiles(ownerDir, "explore")`, then returns `unresolved ? undefined : computeOwnerFingerprint(ownerDir, files, `rust-explore-v1:${envi…`.

*Source: [rust.ts:279–282](../../../../../packages/vibestack/src/targets/rust.ts#L279-L282)*

### `rustOutcome(result, inputs, identified)`

*Takes `result` (`StageOutcome`), `inputs` (`ReturnType<typeof rustInputs>`), and `identified` (yes/no flag); returns `StageOutcome`.*

Returns the result if the result's ok is missing, sets the reason to the inputs' unresolved (falling back to `(!identified ? "tool version unavailable" : undefined)`), and returns an object containing `extraFiles` and `cacheable`.

*Source: [rust.ts:284–293](../../../../../packages/vibestack/src/targets/rust.ts#L284-L293)*

### `wireJsonLine(value)`

*Takes `value`; returns text.*

Serializes `value` to JSON.

*Source: [rust.ts:295–297](../../../../../packages/vibestack/src/targets/rust.ts#L295-L297)*

### `toolVersion(cmd, args, cwd)`

*Takes `cmd` (text), `args` (list of text), and `cwd` (text); asynchronously returns optional text.*

Delegates to `probeToolVersion(findRustBin(cmd), args, cwd)`.

*Source: [rust.ts:299–301](../../../../../packages/vibestack/src/targets/rust.ts#L299-L301)*

### `fingerprintRust(ownerDir, stage?)`

*Takes `ownerDir` (text) and optional `stage` ("types", "tests", "kani", or "verus"); asynchronously returns `TargetFingerprint`.*

```mermaid
flowchart TD
    s1(["fingerprintRust"])
    s2["Set working directory"]
    s1 --> s2
    s3["Set audit bin"]
    s2 --> s3
    s4["Set deny bin"]
    s3 --> s4
    s5["Set types"]
    s4 --> s5
    s6["concurrent"]
    s5 --> s6
    s7["Set extra"]
    s6 --> s7
    s8{"the cargo ver exists?"}
    s7 --> s8
    s9["extra.cargo = cargoVer"]
    s8 -- "Yes" --> s9
    s10{"the clippy ver exists?"}
    s8 --> s10
    s11["extra.clippy = clippyVer"]
    s10 -- "Yes" --> s11
    s12{"the rustfmt ver exists?"}
    s10 --> s12
    s13["extra.rustfmt = rustfmtVer"]
    s12 -- "Yes" --> s13
    s14{"the nextest ver exists?"}
    s12 --> s14
    s15["extra.nextest = nextestVer"]
    s14 -- "Yes" --> s15
    s16{"the kani ver exists?"}
    s14 --> s16
    s17["extra.kani = kaniVer"]
    s16 -- "Yes" --> s17
    s18{"the verus ver exists?"}
    s16 --> s18
    s19["extra.verus = verusVer"]
    s18 -- "Yes" --> s19
    s20{"the audit ver exists?"}
    s18 --> s20
    s21["extra.audit = auditVer"]
    s20 -- "Yes" --> s21
    s22{"the deny ver exists?"}
    s20 --> s22
    s23["extra.deny = denyVer"]
    s22 -- "Yes" --> s23
    s24(["Return { id: rust, version: rustcVer // un…"])
    s22 --> s24
```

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
- Returns an object containing `id`, `version`, and `extra`.

*Source: [rust.ts:303–333](../../../../../packages/vibestack/src/targets/rust.ts#L303-L333)*

### `resolveRustReplayArgs(ownerDir, frozen)`

*Takes `ownerDir` (text) and `frozen` (yes/no flag); returns optional list of text.*

Calls `resolveRustManifests(ownerDir)`, returns nothing (`undefined`) if the has gen is missing, sets the package to whether the has owner exists and `isGenInWorkspace(ownerDir, ownerManifest)` and `readRawCargoPackageName(ge…`, and returns `["test", ...(frozen ? ["--locked"] : []), ...(pkg ? ["-p", pkg] : ["--manifest-path", gen…`.

*Source: [rust.ts:335–341](../../../../../packages/vibestack/src/targets/rust.ts#L335-L341)*

### `runRustReplayItems(items)`

*Takes `items` (list of `ReplayItem`).*

```mermaid
flowchart TD
    s1(["runRustReplayItems"])
    s2{"the items is empty?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set first"]
    s2 --> s4
    s5["resolveRustReplayArgs(first.ownerDir, Boolean…"]
    s4 --> s5
    s6{"the resolved is missing?"}
    s5 --> s6
    s7["Builds path from first.ownerDir / gen / Car…"]
    s6 -- "Yes" --> s7
    s8["Builds path from cacheDirectory(first.root) /…"]
    s6 --> s8
    s9["writeWhole(tracePath, items.map((item) = item…"]
    s8 --> s9
    s10["runCargoCommand(resolved, first.ownerDir, { V…"]
    s9 --> s10
    s11["items.reduce((total, item) = total + item.req…"]
    s10 --> s11
    s12["/^VibeStack replayed (\d+) traces$/m.exec(r.o…"]
    s11 --> s12
    s13{"r.ok and !/test result: ok\. 1 passed; 0 fa…?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15{"r.ok?"}
    s13 --> s15
    s16["Handle branch"]
    s15 -- "Yes" --> s16
    s17{"the items' length is 1?"}
    s15 --> s17
    s18["items[0]!.resolve({ ok: false, summary: gen…"]
    s17 -- "Yes" --> s18
    s19["Math.floor(items.length / 2)"]
    s17 --> s19
    s20["runRustReplayItems(items.slice(0, mid))"]
    s19 --> s20
    s21["runRustReplayItems(items.slice(mid))"]
    s20 --> s21
```

- Returns if the items is empty.
- Sets the first to `items[0]!.req`.
- Calls `resolveRustReplayArgs(first.ownerDir, Boolean(first.frozen))`.
- When the resolved is missing:
  - Builds a temporary path alongside the destination.
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: `no generated Rust crate found at ${missing}` })`.
  - Returns.
- Builds a temporary path alongside the destination.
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

*Takes `ownerDir` (text); asynchronously returns optional `{ inputs: string; rustc: string; cargo: string; }`.*

```mermaid
flowchart TD
    s1(["rustReplayInputs"])
    s2["Builds path from ownerDir / gen"]
    s1 --> s2
    s3["collectRustFiles(gen, tests, ownerDir)"]
    s2 --> s3
    s4{"the unresolved exists?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["For each file in [Cargo.toml, Cargo.lock, .ca…"]
    s4 --> s6
    s7["computeOwnerFingerprint(ownerDir, files, rust…"]
    s6 --> s7
    s8["concurrent"]
    s7 --> s8
    s9(["Return inputs && rustc && cargo ? { inputs…"])
    s8 --> s9
```

- Builds a temporary path alongside the destination.
- Calls `collectRustFiles(gen, "tests", ownerDir)`.
- Returns nothing (`undefined`) if the unresolved exists.
- Walks through each file in `["Cargo.toml", "Cargo.lock", ".cargo/config", ".cargo/confi…`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(candidate)`:
    - Returns nothing (`undefined`) if `untrackedRustInput(ownerDir, candidate, true)`.
    - Appends the candidate to the files.
- Calls `computeOwnerFingerprint(ownerDir, files, `rust-replay-v3:${environment}`, "tests", "nor…`.
- Runs `["rustc", "cargo"].map((cmd) => toolVersion(cmd, ["--versio…` concurrently.
- Returns whether the inputs exists and the rustc exists and `cargo ? { inputs, rustc, cargo } : undefined`.

*Source: [rust.ts:392–405](../../../../../packages/vibestack/src/targets/rust.ts#L392-L405)*

### `prepareRustReplayItem(req, batch)`

*Takes `req` (`ReplayRequest`) and `batch` (map from text to `ReturnType<typeof rustReplayInputs>`); asynchronously returns `PreparedReplay`.*

```mermaid
flowchart TD
    s1(["prepareRustReplayItem"])
    s2["missingReplayEvidence(req)"]
    s1 --> s2
    s3{"the missing exists?"}
    s2 --> s3
    s4["Return { immediate: missing }"]
    s3 -- "Yes" --> s4
    s5["Builds path from req.ownerDir / gen / Cargo.t…"]
    s3 --> s5
    s6{"!fs.existsSync(manifest)?"}
    s5 --> s6
    s7["Return { immediate: { ok: false, summary: n…"]
    s6 -- "Yes" --> s7
    s8["Maps each item of req.traces ((trace) = wireJ…"]
    s6 --> s8
    s9["Set trace content"]
    s8 --> s9
    s10["digest(traceContent)"]
    s9 --> s10
    s11["Resolves path from req.ownerDir"]
    s10 --> s11
    s12["Set pending"]
    s11 --> s12
    s13["Stores dir → pending in batch"]
    s12 --> s13
    s14["Set gen inputs"]
    s13 --> s14
    s15["path.relative(req.root, req.ownerDir).replace…"]
    s14 --> s15
    s16["Set kept"]
    s15 --> s16
    s17["Set ok summary"]
    s16 --> s17
    s18{"the kept exists and recallboolean(req.memor…?"}
    s17 --> s18
    s19["Return { immediate: { ok: true, summary: ${…"]
    s18 -- "Yes" --> s19
    s20(["Return { traceContent, kept, okSummary }"])
    s18 --> s20
```

- Calls `missingReplayEvidence(req)`.
- Returns `{ immediate: missing }` if the missing exists.
- Builds a temporary path alongside the destination.
- Returns an object containing `immediate`, `ok`, `summary`, and `manifest` if `!fs.existsSync(manifest)`.
- Transforms each item of the request's traces.
- Sets the trace content to ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)`.
- Resolves path from `req.ownerDir`.
- Sets the pending to `batch.get(dir)` (falling back to `rustReplayInputs(dir)`).
- Saves the directory in the batch.
- Sets the gen inputs to the pending.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `genInputs ? await entry(req.root, "action", `rust-replay:${relOwner}:${req.spec.nam…`.
- Sets the ok summary to ``generated Rust agrees with Quint on ${req.traces.length} traces${req.wireRoundtrip…`.
- Returns an object containing `immediate`, `ok`, `summary`, `okSummary`, and `cacheable` when the kept exists and `recall<boolean>(req.memory, kept)`, otherwise returns `traceContent`, `kept`, and `okSummary`.

*Source: [rust.ts:407–436](../../../../../packages/vibestack/src/targets/rust.ts#L407-L436)*

### `replayRustBatch(reqs)`

*Takes `reqs` (list of `ReplayRequest`); asynchronously returns list of `StageOutcome`.*

Sets the batch to `new Map<string, ReturnType<typeof rustReplayInputs>>()`, then delegates to `runGroupedReplayBatch(reqs, (req) => prepareRustReplayItem(req, batch), runRustReplayIt…`.

*Source: [rust.ts:438–441](../../../../../packages/vibestack/src/targets/rust.ts#L438-L441)*

### `replayRustOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

Returns `new Promise((resolve, reject) => { pendingReplays.push({ req, resolve, reject }); if (pen…`.

*Source: [rust.ts:445–457](../../../../../packages/vibestack/src/targets/rust.ts#L445-L457)*

### `resolveRustManifests(ownerDir)`

*Takes `ownerDir` (text); returns `{ ownerManifest: any; genManifest: any; hasOwner: any; hasGen: any; }`.*

Builds a temporary path alongside the destination, builds a temporary path alongside the destination, and returns an object containing `ownerManifest`, `hasOwner`, and `hasGen`.

*Source: [rust.ts:459–468](../../../../../packages/vibestack/src/targets/rust.ts#L459-L468)*

### `runStrictCargoClippy(opts)`

*Takes `opts` (`{ readonly targetFlags: readonly string[]; readonly ownerDi…`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runStrictCargoClippy"])
    s2["Set clippy environment"]
    s1 --> s2
    s3{"opts.clippyConfDir?"}
    s2 --> s3
    s4["runCargoCommand( [clippy, ...opts.targetFla…"]
    s3 -- "Yes" --> s4
    s5{"opts.denyLibPrint?"}
    s3 --> s5
    s6["runCargoCommand( [clippy, ...opts.targetFla…"]
    s5 -- "Yes" --> s6
    s7(["Return undefined"])
    s5 --> s7
```

- Sets the clippy environment to `{ CLIPPY_CONF_DIR: opts.clippyConfDir }` when `opts.clippyConfDir`, otherwise nothing (`undefined`).
- When `opts.clippyConfDir`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--all-targets", "--", ...STRICT_CLIPP…`.
  - Returns an object containing `ok` and `summary` if the single's ok is missing.
- Otherwise:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--bins", "--", ...STRICT_CLI…`.
  - Returns an object containing `ok` and `summary` if the strict clippy's ok is missing.
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--tests", "--", ...STRICT_CLIPPY_TEST…`.
  - Returns an object containing `ok`, `summary`, and `detail` if the tests clippy's ok is missing.
- When `opts.denyLibPrint`:
  - Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--", ...STRICT_CLIPPY_FLAGS,…`.
  - Returns an object containing `ok` and `summary` if the lib print's ok is missing.
- Returns nothing (`undefined`).

*Source: [rust.ts:470–542](../../../../../packages/vibestack/src/targets/rust.ts#L470-L542)*

### `resolveVerusTargetFiles(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["resolveVerusTargetFiles"])
    s2["Builds path from ownerDir / Cargo.toml"]
    s1 --> s2
    s3["Set pickRoot(dir)"]
    s2 --> s3
    s4{"fs.existsSync(ownerManifest) and the owner …?"}
    s3 --> s4
    s5["Resolves path from ownerDir / gen"]
    s4 -- "Yes" --> s5
    s6["pickRoot(ownerDir)"]
    s4 --> s6
    s7(["Return single ? [single] : []"])
    s6 --> s7
```

- Builds a temporary path alongside the destination.
- Helper **`pickRoot(dir)`:**
  - Builds a temporary path alongside the destination.
  - Returns the lib rs if `fs.existsSync(libRs)`.
  - Builds a temporary path alongside the destination.
  - Returns the main rs when `fs.existsSync(mainRs)`, otherwise returns nothing (`undefined`).
- When `fs.existsSync(ownerManifest)` and the owner manifest is a workspace manifest:
  - Resolves path from `ownerDir` / `"gen"`.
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

*Takes `dir` (text) and optional `excludedAbsDirs` (set of text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["dirHasKaniHarnesses"])
    s2{"!fs.existsSync(dir)?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["Resolves path from dir"]
    s2 --> s4
    s5["For each rel in collectOwnerFiles(resolvedDir…"]
    s4 --> s5
    s6(["Return false"])
    s5 --> s6
```

- Returns false if `!fs.existsSync(dir)`.
- Resolves path from `dir`.
- Walks through each direction in `collectOwnerFiles(resolvedDir, SKIP_DIRS, (name) => name.en…`:
  - Resolves path from `resolvedDir` / `rel`.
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

*Takes `ownerDir` (text); returns list of `KaniInvocation`.*

```mermaid
flowchart TD
    s1(["resolveKaniTargetInvocations"])
    s2["resolveRustManifests(ownerDir)"]
    s1 --> s2
    s3["Resolves path from ownerDir / gen"]
    s2 --> s3
    s4["Set invocations"]
    s3 --> s4
    s5{"the has owner exists and the owner manifest…?"}
    s4 --> s5
    s6["parseWorkspaceMemberDirs(ownerDir, ownerMan…"]
    s5 -- "Yes" --> s6
    s7{"the has owner exists and dirHasKaniHarnesse…?"}
    s5 --> s7
    s8["Appends { args: [kani, --manifest-path, own…"]
    s7 -- "Yes" --> s8
    s9{"the has gen exists and dirHasKaniHarnesses(…?"}
    s7 --> s9
    s10["Appends { args: [kani, --manifest-path, gen…"]
    s9 -- "Yes" --> s10
    s11(["Return invocations"])
    s9 --> s11
```

- Calls `resolveRustManifests(ownerDir)`.
- Resolves path from `ownerDir` / `"gen"`.
- Sets the invocations to an empty list.
- When the has owner exists and the owner manifest is a workspace manifest:
  - Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
  - Sets the excluded for root to `new Set<string>([genDir, ...memberDirs.map((d) => path.resolve(d))])`.
  - Sets the workspace pkgs to an empty list.
  - Sets the seen pkgs to `new Set<string>()`.
  - Helper **`addPkg(manifestPath)`:**
    - Calls `readRawCargoPackageName(manifestPath)`.
    - When the package exists and the seen pkgs does not contain the package:
      - Adds the package to the seen pkgs.
      - Appends the package to the workspace pkgs.
  - Calls `readRawCargoPackageName(ownerManifest)`.
  - If the root package exists and `dirHasKaniHarnesses(ownerDir, excludedForRoot)`, calls `addPkg(ownerManifest)`.
  - Walks through each member directory in the member dirs:
    - If `dirHasKaniHarnesses(memberDir)`, calls `addPkg(path.join(memberDir, "Cargo.toml"))`.
  - Walks through each package in the workspace pkgs:
    - Appends `{ args: ["kani", "-p", pkg], label: pkg }` to the invocations.
  - If the has gen exists and `!isGenInWorkspace(ownerDir, ownerManifest)` and `dirHasKaniHarnesses(genDir)`, appends an object containing `args` and `label` to the invocations.
  - Returns the invocations.
- If the has owner exists and `dirHasKaniHarnesses(ownerDir, new Set([genDir]))`, appends an object containing `args` and `label` to the invocations.
- If the has gen exists and `dirHasKaniHarnesses(genDir)`, appends an object containing `args` and `label` to the invocations.
- Returns the invocations.

*Source: [rust.ts:596–645](../../../../../packages/vibestack/src/targets/rust.ts#L596-L645)*

### `runKaniOrVerusVerify(opts)`

*Takes `opts` (`{ readonly mode: "kani" | "verus"; readonly req: VerifyRequ…`); asynchronously returns `StageOutcome`.*

- Sets `{ mode, req, kept, allowMissingLocally,…` to the opts.
- When the mode is "kani":
  - When `!findRustBin("cargo-kani")`:
    - Sets the strict to whether the allow missing locally is missing or `Boolean(process.env.CI)`.
    - Returns an object containing `ok` and `summary`.
  - Returns an object containing `ok`, `summary`, and `detail` if the kani invocations is set and the kani invocations is empty.
  - Sets the runs to the kani invocations (falling back to `[{ args: kaniArgs, label: "" }]`).
  - Builds a temporary path alongside the destination.
  - Calls `readRawCargoPackageName(genManifest)`.
  - Helper **`generatedRun({ args })`** — Returns whether `args.includes(genManifest)` or `Boolean(pkg && args.includes(pkg))`.
  - Checks whether any item in the runs `generatedRun`.
  - Sets the expected to the opts' kani origins (falling back to `(generated ? rustKaniOrigins(req.ownerDir, req.models) : new Ma…`).
  - Returns an object containing `ok`, `summary`, and `detail` if the generated is missing and `expected.size`.
  - Sets the bounds to `generated ? ' Generated harnesses check initialization, single transitions and laws…`.
  - Sets the cached to `kept && recall<number>(req.memory, kept)`.
  - Returns an object containing `ok`, `summary`, `cached`, `bounds`, and `detail` if the cached exists and the cached is safe integer and the cached is at least `Math.max(expected.size, runs.length)`.
  - Sets the labels to an empty list.
  - Sets the verified to 0.
  - Walks through each inv in the runs:
    - Calls `inv.args.indexOf("--manifest-path")`.
    - Sets the directory to the request's owner directory when the manifest index is below 0, otherwise `path.dirname(inv.args[manifestIndex + 1]!)`.
    - Builds a temporary path alongside the destination.
    - Sets the locked to `fileDigestIfExists(lock)` when `req.frozen`, otherwise nothing (`undefined`).
    - When `req.frozen`:
      - If the locked is missing, delegates to `missingFrozenCargoLockOutcome(path.relative(req.ownerDir, lock))`.
      - Awaits `runCargoCommand(["tree", "--locked", "--depth", "0", ...inv.args.slice(1)], req.ownerDi…`.
      - Returns an object containing `ok`, `summary`, and `detail` if the tree's ok is missing.
    - Sets the arguments to `[...inv.args, "--output-format", "terse"]`.
    - Awaits `runCargoCommand(args, req.ownerDir, undefined, req.memory.actionSignal)`.
    - Returns an object containing `ok`, `summary`, and `detail` if the locked exists and the locked is not `fileDigestIfExists(lock)`.
    - When the r's ok is missing:
      - Filters `[...r.output.matchAll(/^Verification failed for - (\S+)\s*$/gm)]
          .map((match) => match[1].replace(/^r#/, ""))` to items where `generatedRun(inv)` and the expected already contains the name.
      - Transforms each item of the failures.
      - Returns an object containing `ok` and `summary`.
    - Calls `/^Complete - ([1-9]\d*) successfully verified harnesses, 0 failures, (\d+) total\.$/m.e…`.
    - Returns an object containing `ok` and `summary` if the summary is missing or `summary[1]` is not `summary[2]`.
    - When `generatedRun(inv)` and `expected.size`:
      - Sets the checked to `new Set([...r.output.matchAll(/^(?:Thread \d+: )?Checking harness (\S+)\.\.\.$/gm)]…`.
      - Filters `[...expected]` to items `([name]) => !checked.has(name)`.
      - Returns an object containing `ok`, `summary`, and `detail` if `missing.length` or `Number(summary[1])` is below the expected's size.
    - Updates `verified += Number(summary[1])`.
    - If `inv.label`, appends its label to the labels.
  - If the kept exists, calls `store(req.memory, kept, verified)`.
  - Returns an object containing `ok`, `summary`, and `verified`.
- Calls `findRustBin("verus")`.
- When the verus exe is missing:
  - Sets the strict to whether the allow missing locally is missing or `Boolean(process.env.CI)`.
  - Returns an object containing `ok` and `summary`.
- Calls `resolveVerusTargetFiles(req.ownerDir)`.
- Returns an object containing `ok` and `summary` if the target files is empty.
- Sets the cached to `kept && recall<number>(req.memory, kept)`.
- Returns an object containing `ok`, `summary`, `cached`, and `detail` if the cached exists and the cached is safe integer and the cached exceeds 0.
- Sets the verified to 0.
- Walks through each target file in the target files:
  - Sets the arguments to `["--crate-type=lib", targetFile]` when `path.basename(targetFile)` is "lib.rs", otherwise `[target…`.
  - Awaits `exec(verusExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
  - Trims whitespace from ``${result.stdout}\n${result.stderr}``.
  - Sets the count to `/^verification results:: ([1-9]\d*) verified, 0 errors$/m.exec(detail)?.[1]`.
  - When the result's status is not 0 or `result.stopped` or the count is missing:
    - Sets the reason to "verification failed" when the result's status is not 0 or `result.stopped`, otherwise did not confirm an….
    - Sets the hint to whether the count is missing and the result's status is 0 and `!result.stopped ? "Include proof functions in a ve…`.
    - Returns an object containing `ok`, `summary`, and `reason`.
  - Updates `verified += Number(count)`.
- If the kept exists, calls `store(req.memory, kept, verified)`.
- Returns an object containing `ok`, `summary`, `verified`, `detail`, and `cacheable`.

*Source: [rust.ts:647–807](../../../../../packages/vibestack/src/targets/rust.ts#L647-L807)*

### `isRustAuditOfflineSkip(output)`

*Takes `output` (text); returns yes/no flag.*

Returns whether `!RUST_ADVISORY_RE.test(output)` and `RUST_AUDIT_OFFLINE_RE.test(output)`.

*Source: [rust.ts:812–814](../../../../../packages/vibestack/src/targets/rust.ts#L812-L814)*

### `runRustAdvisoryTool(bin, args, ownerDir, summary, required, signal?)`

*Takes `bin` (text), `args` (list of text), `ownerDir` (text), `summary` (text), `required` (yes/no flag), and optional `signal` (`AbortSignal`); asynchronously returns optional `StageOutcome`.*

Awaits `exec(bin, args, ownerDir, process.env, undefined, signal)`, trims whitespace from ``${r.stdout}\n${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}``, and returns an object containing `ok`, `summary`, and `cacheable` when the r's status is not 0 or `r.stopped` and the required exists or the out is not a rust audit offline skip, otherwise returns nothing (`undefined`).

*Source: [rust.ts:816–830](../../../../../packages/vibestack/src/targets/rust.ts#L816-L830)*

### `runRustAuditCheck(ownerDir, signal?, opts?)`

*Takes `ownerDir` (text), optional `signal` (`AbortSignal`), and optional `opts` (`{ readonly required?: boolean; readonly requireDeny?: boole…`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["runRustAuditCheck"])
    s2["Boolean(opts.required)"]
    s1 --> s2
    s3["Boolean(opts.requireDeny)"]
    s2 --> s3
    s4["findRustBin(cargo-audit)"]
    s3 --> s4
    s5["findRustBin(cargo-deny)"]
    s4 --> s5
    s6{"the require deny exists and the deny bin is…?"}
    s5 --> s6
    s7["Return { ok: false, summary: cargo-deny is …"]
    s6 -- "Yes" --> s7
    s8{"the required exists and the audit bin is mi…?"}
    s6 --> s8
    s9["Return { ok: false, summary: cargo-audit or…"]
    s8 -- "Yes" --> s9
    s10{"the audit bin exists?"}
    s8 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12{"the deny bin exists and the audit bin is mi…?"}
    s10 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return undefined"])
    s12 --> s14
```

- Calls `Boolean(opts.required)`.
- Calls `Boolean(opts.requireDeny)`.
- Calls `findRustBin("cargo-audit")`.
- Calls `findRustBin("cargo-deny")`.
- Returns an object containing `ok`, `summary`, and `detail` if the require deny exists and the deny bin is missing.
- Returns an object containing `ok` and `summary` if the required exists and the audit bin is missing and the deny bin is missing.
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

Returns nothing (`undefined`) when the mode is not "nightly", otherwise returns an object containing `VIBESTACK_NIGHTLY` and `PROPTEST_CASES`.

*Source: [rust.ts:874–880](../../../../../packages/vibestack/src/targets/rust.ts#L874-L880)*

### `appendRustWorkerArgs(args, isNextest, maxWorkers)`

*Takes `args` (list of text), `isNextest` (yes/no flag), and `maxWorkers` (optional number).*

```mermaid
flowchart TD
    s1(["appendRustWorkerArgs"])
    s2{"the maximum workers is missing or the maxim…?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set cap(raw, automatic)"]
    s2 --> s4
    s5["cap(process.env.CARGO_BUILD_JOBS, default)"]
    s4 --> s5
    s6["Set tests"]
    s5 --> s6
    s7{"the builds exists?"}
    s6 --> s7
    s8["Appends isNextest ? --build-jobs : -j to ar…"]
    s7 -- "Yes" --> s8
    s9{"the tests exists?"}
    s7 --> s9
    s10["Handle branch"]
    s9 -- "Yes" --> s10
```

- Returns if the maximum workers is missing or the maximum workers is not an integer or the maximum workers is below 1.
- Helper **`cap(raw, automatic)`:**
  - If the raw is missing or the raw is the automatic, delegates to `String(maxWorkers)`.
  - Returns nothing (`undefined`) if `!/^[+-]?\d+$/.test(raw)`.
  - Parses the raw as a number.
  - Returns nothing (`undefined`) if the value is not safe integer or the value is missing or the value is below 0 and the automatic is missing.
  - Sets the limit to `Math.max(1, os.availableParallelism() + value)` when the value is below 0, otherwise the value.
  - Delegates to `String(Math.min(maxWorkers, limit))`.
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

*Takes optional `lockLabel` (text); returns `StageOutcome`.*

Returns an object containing `ok`, `summary`, `lockLabel`, and `detail`.

*Source: [rust.ts:901–908](../../../../../packages/vibestack/src/targets/rust.ts#L901-L908)*

### `typecheckRustOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["typecheckRustOwner"])
    s2["resolveRustManifests(req.ownerDir)"]
    s1 --> s2
    s3{"the has owner is missing and the has gen is…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Boolean(req.frozen)"]
    s3 --> s5
    s6["isFormatSkipped(req.owner.stages)"]
    s5 --> s6
    s7["Set skip audit"]
    s6 --> s7
    s8["Set audit required"]
    s7 --> s8
    s9["Checks whether path.join(req.ownerDir, deny.t…"]
    s8 --> s9
    s10["Set has cargo lock"]
    s9 --> s10
    s11{"the frozen exists and the has owner exists …?"}
    s10 --> s11
    s12["missingFrozenCargoLockOutcome()"]
    s11 -- "Yes" --> s12
    s13{"the audit required exists and the has owner…?"}
    s11 --> s13
    s14["Return { ok: false, summary: Cargo.lock is …"]
    s13 -- "Yes" --> s14
    s15["Set use locked"]
    s13 --> s15
    s16["Set live audit"]
    s15 --> s16
    s17["Set audit()"]
    s16 --> s17
    s18["Set fmt arguments"]
    s17 --> s18
    s19["fingerprintRust(req.ownerDir, types)"]
    s18 --> s19
    s20["Boolean(fp.version !== unknown && fp.extra?.c…"]
    s19 --> s20
    s21["rustInputs(req.ownerDir, types, normal)"]
    s20 --> s21
    s22["Set kept"]
    s21 --> s22
    s23["Set success()"]
    s22 --> s23
    s24{"the kept exists and recallboolean(req.memor…?"}
    s23 --> s24
    s25["Return (await audit()) ?? success()"]
    s24 -- "Yes" --> s25
```

- Calls `resolveRustManifests(req.ownerDir)`.
- Returns nothing (`undefined`) if the has owner is missing and the has gen is missing.
- Calls `Boolean(req.frozen)`.
- Calls `isFormatSkipped(req.owner.stages)`.
- Sets the skip audit to req.owner.stages.audit === "skip.
- Sets the audit required to !skipAudit && req.owner.stages.verify === "audit.
- Checks whether `path.join(req.ownerDir, "deny.toml")` exists.
- Sets the has cargo lock to whether the has owner exists and `fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
- If the frozen exists and the has owner exists and the has cargo lock is missing, delegates to `missingFrozenCargoLockOutcome()`.
- Returns an object containing `ok`, `summary`, and `detail` if the audit required exists and the has owner exists and the has cargo lock is missing.
- Sets the use locked to whether the frozen exists and the has cargo lock exists.
- Sets the live audit to whether the skip audit is missing and the has cargo lock exists and `Boolean(auditRequired || hasDenyToml || findRustBin("…`.
- Helper **`audit()`** — Returns `liveAudit ? runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { required: auditReq…`.
- Sets the fmt arguments to `resolveUserCargoFmtArgs(req.ownerDir, ownerManifest)` when the skip format is missing and the has owner exists, otherwise `un…`.
- Awaits `fingerprintRust(req.ownerDir, "types")`.
- Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && fp.extra.clippy && (!fmtArgs || …`.
- Calls `rustInputs(req.ownerDir, "types", "normal")`.
- Sets the kept to whether the identified exists and `inputs.key ? await entry(req.root, "types", req.dirPrefix, { format: …`.
- Helper **`success()`** — Delegates to `rustOutcome({ ok: true, summary: "Rust crate passes policy lint and cargo clippy", deta…`.
- Returns `(await audit())` (falling back to `success()`) if the kept exists and `recall<boolean>(req.memory, kept)`.
- Sets the target flags to `[ ...(hasOwner ? (isWorkspaceManifest(ownerManifest) ? ["--workspace"] : ["--manife…`.
- Returns an object containing `ok`, `summary`, and `detail` if the fmt arguments exists and `!findRustBin("rustfmt")`.
- Calls `ensureClippyConfDir(req.root, req.ownerDir)`.
- Calls `hasRustLibTarget(req.ownerDir, ownerManifest, hasOwner, hasGen)`.
- Runs `policyLintStageFailure(req.ownerDir, "rust")` and `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…` and `runStrictCargoClippy({ targetFlags, ownerDir: req.ownerDir,…` and `audit()` concurrently.
- Returns the policy failure if the policy failure exists.
- Returns an object containing `ok`, `summary`, and `detail` if the fmt response exists and the fmt response's ok is missing.
- Returns the clippy failure if the clippy failure exists.
- If the kept exists, calls `store(req.memory, kept, true)`.
- Returns the audit failure (falling back to `success()`).

*Source: [rust.ts:910–1003](../../../../../packages/vibestack/src/targets/rust.ts#L910-L1003)*

### `rustTestSubcommand()`

*Returns list of text.*

Returns `findRustBin("cargo-nextest") ? ["nextest", "run", "--no-tests=warn"] : ["test"]`.

*Source: [rust.ts:1005–1007](../../../../../packages/vibestack/src/targets/rust.ts#L1005-L1007)*

### `rustTestEvidence(output, nextest)`

*Takes `output` (text) and `nextest` (yes/no flag); returns `{ passed: any; names: Set<any>; }`.*

- Calls `stripVTControlCharacters(output)`.
- Sets the result to `/^ *Summary +\[[^\]]+\] +\d+ tests? run: (\d+) passed\b/gm` when the nextest exists, otherwise `/^test resul…`.
- Calls `[...plain.matchAll(result)].reduce((n, m) => n + Number(m[1]), 0)`.
- Sets the names to `/^ *(?:PASS|LEAK|FLAKY(?: \d+\/\d+)?|TRY \d+ PASS) +\[.*\] .+ (\w+)$/gm` when the nextest exists, otherwise `…`.
- Returns `{ passed, names: new Set([...plain.matchAll(names)].map((m) => m[1])) }`.

*Source: [rust.ts:1009–1019](../../../../../packages/vibestack/src/targets/rust.ts#L1009-L1019)*

### `rustProjectTests(ownerDir, files, properties)`

*Takes `ownerDir` (text), `files` (set of text), and `properties` (list of text); returns `{ authored: boolean; collision: boolean; }`.*

```mermaid
flowchart TD
    s1(["rustProjectTests"])
    s2["Set gen prefix"]
    s1 --> s2
    s3["Set authored"]
    s2 --> s3
    s4["Set collision"]
    s3 --> s4
    s5["For each file in files"]
    s4 --> s5
    s6(["Return { authored, collision }"])
    s5 --> s6
```

- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Sets the authored to false.
- Sets the collision to false.
- Walks through each file in the files:
  - When `!(path.resolve(file).startsWith(genPrefix))`:
    - Reads file `file`.
    - If the authored is missing and `text.includes("test")`, updates the authored to `/#\s*\[\s*(?:\w+::)*(?:test|rstest|test_case|proptest)\s*[\…`.
    - If the collision is missing, updates the collision to `properties.some((name) => text.includes(name))`.
    - If the authored exists and the collision exists or the properties' length is missing, exits the loop.
- Returns `authored` and `collision`.

*Source: [rust.ts:1021–1033](../../../../../packages/vibestack/src/targets/rust.ts#L1021-L1033)*

### `testRustOwner(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

- Calls `resolveRustManifests(req.ownerDir)`.
- Sets the wants proptest to whether the request's owner faces proptest is not false.
- Builds a temporary path alongside the destination.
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
- Sets the cached to `kept && recall<number>(req.memory, kept)`.
- If the cached exists and the cached is safe integer and the cached exceeds 0, delegates to `rustOutcome({ ok: true, summary: `Rust tests pass (cached, ${cached} passed)`, detail: …`.
- Sets the is workspace to whether the has owner exists and the owner manifest is a workspace manifest.
- Sets the gen included in workspace to whether the is workspace exists and `isGenInWorkspace(req.ownerDir, ownerManifest)`.
- Sets the has doctests to whether the has owner exists and `workspaceHasDoctests(req.ownerDir, inputs.files)`.
- Sets the properties to `hasGenProps ? [...fs.readFileSync(propertyFile, "utf8").matchAll(/#\[test\]\s*fn (\…`.
- Calls `rustProjectTests(req.ownerDir, inputs.code, genIncludedInWorkspace ? properties : [])`.
- Sets the separate to whether `project.collision` and `readRawCargoPackageName(genManifest)`.
- Returns an object containing `ok`, `summary`, and `detail` if `project.collision` and the separate is missing.
- Sets the authored to 0.
- Sets the confirmed to `new Set<string>()`.
- Helper **`count(output, generated)`:**
  - Calls `rustTestEvidence(output, isNextest)`.
  - When the generated exists:
    - Walks through each name in the properties:
      - If the names already contains the name, adds the name to the confirmed.
  - Sets the replay to 1 when the generated exists and the names already contains "replay_traces", otherwise 0.
  - Updates `authored += passed - confirmed.size - replay`.
- When the has owner exists:
  - Sets the arguments to `[...subcmd, "--workspace"]` when the is workspace exists, otherwise `[...subcmd, "--manifest-path", ownerMani…`.
  - If the separate exists, appends "--exclude" to the arguments.
  - If the use locked exists, appends "--locked" to the arguments.
  - If the is nextest is missing and the has doctests is missing, appends "--all-targets" to the arguments.
  - If the is nextest exists and the gen included in workspace exists, appends "--status-level" to the arguments.
  - Calls `appendRustWorkerArgs(args, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(args, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the r's ok is missing.
  - Calls `count(r.output, genIncludedInWorkspace && !separate)`.
  - When the is nextest exists and the has doctests exists:
    - Sets the doc arguments to `["test", "--workspace", "--doc"]` when the is workspace exists, otherwise `["test", "--manifest-path", ownerM…`.
    - If the use locked exists, appends "--locked" to the doc arguments.
    - Calls `appendRustWorkerArgs(docArgs, false, req.maxWorkers)`.
    - Awaits `runCargoCommand(docArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
    - Returns an object containing `ok`, `summary`, `detail`, and `cacheable` if the doc response's ok is missing.
    - Updates `authored += rustTestEvidence(docRes.output, false).passed`.
- When the has gen props exists and the gen included in workspace is missing or the separate exists:
  - Sets the has gen lock to the has cargo lock when the gen included in workspace exists, otherwise `fs.existsSync(path.join(req.ownerDir, "gen"…`.
  - If the frozen exists and the has gen lock is missing, delegates to `missingFrozenCargoLockOutcome("gen/Cargo.lock")`.
  - Sets the gen arguments to `[...subcmd, "--manifest-path", genManifest, ...(frozen && hasGenLock ? ["--locked"]…`.
  - When the separate is missing:
    - Appends "--test" to the gen arguments.
  - Otherwise:
    - If the is nextest is missing and the has doctests is missing, appends "--all-targets" to the gen arguments.
  - If the is nextest exists, appends "--status-level" to the gen arguments.
  - Calls `appendRustWorkerArgs(genArgs, isNextest, req.maxWorkers)`.
  - Awaits `runCargoCommand(genArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
  - Returns an object containing `ok`, `summary`, and `detail` if the property response's ok is missing.
  - Calls `count(propRes.output, true)`.
- When the has gen props exists and the properties' length is missing or the confirmed's size is not the properties' length:
  - Filters the properties to items where the confirmed does not contain the name.
  - Returns an object containing `ok`, `summary`, and `detail`.
- Sets the passed to `authored + confirmed.size`.
- Returns an object containing `ok`, `summary`, and `detail` if the authored is below 0 or the passed is missing or the authored is missing and the has owner exists and `project.authored`.
- If the kept exists, calls `store(req.memory, kept, passed)`.
- Delegates to `rustOutcome({ ok: true, summary: `Rust tests pass${isNextest ? (hasDoctests ? " (nextes…`.

*Source: [rust.ts:1035–1152](../../../../../packages/vibestack/src/targets/rust.ts#L1035-L1152)*

### `verifyRustOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns optional `StageOutcome`.*

```mermaid
flowchart TD
    s1(["verifyRustOwner"])
    s2["Set mode"]
    s1 --> s2
    s3{"the mode is not kani and the mode is not ve…?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the mode is audit?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["fingerprintRust(req.ownerDir, mode)"]
    s5 --> s7
    s8["Boolean(fp.extra?.[mode] && (mode !== kani //…"]
    s7 --> s8
    s9["rustInputs(req.ownerDir, types, normal)"]
    s8 --> s9
    s10["Set kani invocations"]
    s9 --> s10
    s11["Set kani origins"]
    s10 --> s11
    s12["Set kept"]
    s11 --> s12
    s13["Builds path from req.ownerDir / Cargo.toml"]
    s12 --> s13
    s14["Set kani arguments"]
    s13 --> s14
    s15["runKaniOrVerusVerify({ mode, req, kept, allow…"]
    s14 --> s15
    s16["rustOutcome(result, inputs, identified)"]
    s15 --> s16
```

- Sets the mode to the request's owner stages verify.
- Returns nothing (`undefined`) if the mode is not "kani" and the mode is not "verus" and the mode is not "audit".
- When the mode is "audit":
  - Returns an object containing `ok`, `summary`, and `detail` if `!fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
  - Awaits `runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { required: true, requireDeny:…`.
  - Returns the failure when the failure exists, otherwise returns an object containing `ok`, `summary`, `detail`, and `cacheable`.
- Awaits `fingerprintRust(req.ownerDir, mode)`.
- Calls `Boolean(fp.extra?.[mode] && (mode !== "kani" || (fp.extra.cargo && fp.version !== "unkn…`.
- Calls `rustInputs(req.ownerDir, "types", "normal")`.
- Sets the kani invocations to `resolveKaniTargetInvocations(req.ownerDir)` when the mode is "kani", otherwise nothing (`undefined`).
- Sets the kani origins to `rustKaniOrigins(req.ownerDir, req.models)` when the mode is "kani", otherwise nothing (`undefined`).
- Sets the kept to whether the identified exists and `inputs.key ? await entry(req.root, "action", `rust-verify:${req.dirPr…`.
- Builds a temporary path alongside the destination.
- Sets the kani arguments to whether `fs.existsSync(ownerManifest)` and `isWorkspaceManifest(ownerManifest) ? ["kani", "--wo…`.
- Awaits `runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: false, kaniArgs, kaniInvoc…`.
- Delegates to `rustOutcome(result, inputs, identified)`.

*Source: [rust.ts:1154–1196](../../../../../packages/vibestack/src/targets/rust.ts#L1154-L1196)*

### `rustTarget`

| Key | Value |
| :--- | :--- |
| `id` | "rust" |
| `label` | "Rust" |
| `mode` | "native-core" |
| `extensions` | RUST_EXTENSIONS |
| `manifestFiles` | RUST_MANIFESTS |
| `lockFiles` | RUST_LOCKFILES |
| `ignoreDirs` | RUST_IGNORE_DIRS |
| `emitOwner` | emitRustOwner |
| `replay` | replayRustOwner |
| `typecheck` | typecheckRustOwner |
| `runTests` | testRustOwner |
| `verify` | verifyRustOwner |
| `fingerprint` | (ownerDir) => fingerprintRust(ownerDir) |
| `fastStamps` | rustFastStamps |
| `exploreFingerprint` | rustExploreFingerprint |
| `inputFingerprint` | (ownerDir, kind, mode) => rustInputs(ownerDir, kind, mode).key |
| `isTestFile` | isRustTestFile |

*Source: [rust.ts:1198–1216](../../../../../packages/vibestack/src/targets/rust.ts#L1198-L1216)*
