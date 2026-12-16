# Module Specification: `rust.ts`

- **Source:** `packages/vibestack/src/targets/rust.ts` (TypeScript, rev `dcd1f5c6868d`)
- **Coverage:** 60 explained · 0 partial · 0 opaque (60 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `KaniInvocation` | readonly `args: string[]`, readonly `label: string` | `rust.ts:L591-L594` |

## Behaviors

### `isRustFile` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.endsWith(".rs") || RUST_CONFIG_FILES.has(name)`.

<details>
<summary>Details & Provenance (`rust.ts:L95`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:95-95` (offsets `2802..2900`, hash `38136e863c5f`)

</details>

### `isRustTestFile` (function)

- **Inputs:** `relPosixPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/(?:^|\/)tests\/.*\.rs$/.test(relPosixPath) || /_test\.rs$/.test(relPosixPath)`.

<details>
<summary>Details & Provenance (`rust.ts:L97-L99`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:97-99` (offsets `2902..3049`, hash `ae39454695f3`)

</details>

### `cargoExtraDirs` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[path.join(process.env.CARGO_HOME || path.join(os.homedir(), ".cargo"), "bin"), path.join…`.

<details>
<summary>Details & Provenance (`rust.ts:L101-L103`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/rust.ts:101-103` (offsets `3051..3222`, hash `edad52d11311`)

</details>

### `findRustBin` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `findBinaryIn(name, cargoExtraDirs())`.

<details>
<summary>Details & Provenance (`rust.ts:L105-L107`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/rust.ts:105-107` (offsets `3224..3329`, hash `04c66b82e1da`)

</details>

### `resolveUserCargoFmtArgs` (exported function)

- **Inputs:** `ownerDir: string`, `ownerManifest: string`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. **If** `!isWorkspaceManifest(ownerManifest)`:
   1. Returns `["fmt", "--manifest-path", ownerManifest, "--", "--check"]`.
2. Stores as `genDir`: Calls `path.resolve(ownerDir, "gen")`.
3. Stores as `members`: Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
4. **If** `members.length === 0`:
   1. Returns `["fmt", "--all", "--", "--check"]`.
5. Sets `userMembers` to `new Set(members.filter((d) => path.resolve(d) !== genDir))`.
6. **If** `readRawCargoPackageName(ownerManifest)`:
   1. Calls `userMembers.add(path.resolve(ownerDir))`.
7. **If** `userMembers.size === 0`:
   1. Returns `undefined`.
8. Stores as `pkgs`: Calls `[...userMembers] .map((d) => readRawCargoPackageName(path.join(d, "Cargo.toml"))) .filt…`.
9. **If** `pkgs.length === 0`:
   1. Returns `["fmt", "--all", "--", "--check"]`.
10. Returns `["fmt", "--check", ...pkgs.flatMap((pkg) => ["-p", pkg])]`.

<details>
<summary>Details & Provenance (`rust.ts:L111-L128`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/targets/rust.ts:111-128` (offsets `3364..4294`, hash `b1f3735feb5f`)

</details>

### `ensureClippyConfDir` (exported function)

- **Inputs:** `root: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `userContent` to `""`.
2. **Loops (for-of)** over `const name of ["clippy.toml", ".clippy.toml"]`:
   1. Stores as `candidate`: Calls `path.join(ownerDir, name)`.
   2. **If** `fs.existsSync(candidate)`:
      1. **Runs protected scope** with failure handling:
         1. Mutates state: userContent = fs.readFileSync(candidate, "utf8").
         **On failure** (`any exception`):
            1. Returns `undefined`.
      2. **[Opaque expression]** `break;` (`rust.ts:L140`).
3. **Loops (for-of)** over `const key of CLIPPY_TEST_ALLOW_KEYS`:
   1. **If** `new RegExp(`^\\s*${key}\\s*=\\s*false\\b`, "m").test(userContent)`:
      1. Returns `undefined`.
4. Stores as `missingLines`: Calls `CLIPPY_TEST_ALLOW_KEYS .filter((key) => !new RegExp(`^\\s*${key}\\s*=`, "m").test(userC…`.
5. **If** `!/^\s*too-many-lines-threshold\s*=/m.test(userContent)`:
   1. Calls `missingLines.push(`too-many-lines-threshold = ${CLIPPY_MAX_LINES_THRESHOLD}`)`.
6. Sets `merged` to `userContent ? `${userContent.trimEnd()}\n${missingLines.length ? `${missingLines.jo…`.
7. Stores as `confDir`: Calls `path.join(cacheDirectory(root), "clippy", digest(merged))`.
8. Stores as `confFile`: Calls `path.join(confDir, "clippy.toml")`.
9. Sets `existing` to `fs.existsSync(confFile) ? fs.readFileSync(confFile, "utf8") : undefined`.
10. **If** `existing !== merged`:
   1. Calls `writeWhole(confFile, merged)`.
11. Returns `confDir`.

<details>
<summary>Details & Provenance (`rust.ts:L130-L162`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/rust.ts:130-162` (offsets `4296..5622`, hash `2a4509159926`)

</details>

### `workspaceHasDoctests` (exported function)

- **Inputs:** `ownerDir: string`, `files: string[]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
2. **Loops (for-of)** over `const file of files`:
   1. **If** `!file.endsWith(".rs")`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L167`).
   2. Stores as `abs`: Calls `path.resolve(file)`.
   3. **If** `abs.startsWith(genPrefix)`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L169`).
   4. Stores as `rel`: Calls `path.relative(ownerDir, abs).replaceAll(path.sep, "/")`.
   5. **If** `isRustTestFile(rel)`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L171`).
   6. **Runs protected scope** with failure handling:
      1. **If** `/^\s*\/\/[/!]\s*```/m.test(fs.readFileSync(abs, "utf8"))`:
         1. Returns `true`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`rust.ts:L175`).
3. Returns `false`.

<details>
<summary>Details & Provenance (`rust.ts:L164-L179`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:164-179` (offsets `5624..6228`, hash `cf83b8a103b3`)

</details>

### `packageHasLibTarget` (function)

- **Inputs:** `pkgDir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(pkgDir, "src", "lib.rs"))`:
   1. Returns `true`.
2. Stores as `manifestPath`: Calls `path.join(pkgDir, "Cargo.toml")`.
3. **If** `!fs.existsSync(manifestPath)`:
   1. Returns `false`.
4. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `/^\s*\[lib\]/m.test(fs.readFileSync(manifestPath, "utf8"))`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`rust.ts:L181-L190`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:181-190` (offsets `6230..6576`, hash `181410c7fd2b`)

</details>

### `hasRustLibTarget` (function)

- **Inputs:** `ownerDir: string`, `ownerManifest: string`, `hasOwner: boolean`, `hasGen: boolean`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!hasOwner`:
   1. Returns `hasGen && packageHasLibTarget(path.join(ownerDir, "gen"))`.
2. **If** `packageHasLibTarget(ownerDir)`:
   1. Returns `true`.
3. **If** `!isWorkspaceManifest(ownerManifest)`:
   1. Returns `false`.
4. Stores as `members`: Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
5. Returns result of: Calls `members.some((memberDir) => packageHasLibTarget(memberDir))`.

<details>
<summary>Details & Provenance (`rust.ts:L192-L198`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:192-198` (offsets `6578..7022`, hash `88082e4b0507`)

</details>

### `collectRustFiles` (function)

- **Inputs:** `dir: string`, `kind: "types" | "tests" | "driver" | "explore"`, `cwd: string`
- **Contract (declared/inferred):** Returns `{ files: string[]; code: Set<string>; extraFiles: string[]; environment: string; unresolved: string | undefined; }`

**Execution sequence:**
1. Sets `keep` to `(file: string) => { if (kind === "types" || kind === "tests") return true; const re…`.
2. Sets `unresolved` to `undefined`.
3. Stores as `sources`: Calls `collectOwnerFiles(dir, SKIP_DIRS, isRustFile, [], (file) => { if (keep(file)) unresolve…`.
4. Sets `collected` to `new Set(sources)`.
5. Sets `assets` to `new Set<string>()`.
6. Sets `code` to `new Set(sources.filter((file) => file.endsWith(".rs")))`.
7. **Loops (for-of)** over `const file of code`:
   1. Stores as `{ includes, dynamic }`: Calls `rustSourceInputs(file)`.
   2. **Loops (for-of)** over `const include of includes`:
      1. Stores as `asset`: Calls `resolveRustInclude(dir, file, include)`.
      2. **If** `!asset`:
         1. Mutates state: unresolved ??= `cannot safely track a Rust include in ${path.relative(dir,….
         **Otherwise:**
            1. Calls `assets.add(asset)`.
            2. Calls `collected.add(asset)`.
            3. **If** `include?.source`:
               1. Calls `code.add(asset)`.
   3. **If** `dynamic`:
      1. Mutates state: unresolved ??= `untracked Rust ${dynamic} input in ${path.relative(dir, fi….
8. Sets `checkCargoConfig` to `(baseDir: string) => { for (const rel of [".cargo/config.toml", ".cargo/config"]) {…`.
9. Calls `checkCargoConfig(dir)`.
10. Stores as `manifestPath`: Calls `path.join(dir, "Cargo.toml")`.
11. **If** `fs.existsSync(manifestPath) && isWorkspaceManifest(manifestPath)`:
   1. **Loops (for-of)** over `const memberDir of parseWorkspaceMemberDirs(dir, manifestPath)`:
      1. Calls `checkCargoConfig(memberDir)`.
12. **Loops (for-of)** over `const file of collected`:
   1. **If** `!code.has(file)`:
      1. Mutates state: unresolved ??= untrackedRustInput(dir, file).
13. Stores as `settings`: Calls `rustSettingsFiles(cwd, kind === "tests")`.
14. **Loops (for-of)** over `const file of settings`:
   1. **If** `!collected.has(file) && /^config(?:\.toml)?$/.test(path.basename(file))`:
      1. Mutates state: unresolved ??= untrackedRustInput(dir, file).
15. Stores as `environment`: Calls `rustEnvironment(settings, kind === "tests")`.
16. Returns `{ files: [...collected].sort((a, b) => a.localeCompare(b)), code, extraFiles: [...assets]…`.

<details>
<summary>Details & Provenance (`rust.ts:L200-L249`, status: explained)</summary>

- Raw return type: `{ files: string[]; code: Set<string>; extraFiles: string[]; environment: string; unresolved: string | undefined; }`
- Source span: `packages/vibestack/src/targets/rust.ts:200-249` (offsets `7024..9356`, hash `3bf099ab0602`)

</details>

### `rustEnvironment` (function)

- **Inputs:** `files: readonly string[]`, `tests: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `settings`: Calls `files.map((file) => [path.basename(file), fileDigestIfExists(file)])`.
2. Returns result of: Calls `digest(JSON.stringify([targetEnvironment("rust", tests), settings]))`.

<details>
<summary>Details & Provenance (`rust.ts:L251-L254`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/rust.ts:251-254` (offsets `9358..9604`, hash `e1377cdabc59`)

</details>

### `rustFastStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
2. Stores as `{ files: allFiles, environment }`: Calls `collectRustFiles(ownerDir, "tests")`.
3. Sets `nonGen` to `[]`.
4. Sets `genFiles` to `[]`.
5. **Loops (for-of)** over `const file of allFiles`:
   1. **If** `path.resolve(file).startsWith(genPrefix)`:
      1. Calls `genFiles.push(file)`.
      **Otherwise:**
         1. Calls `nonGen.push(file)`.
6. Stores as `bins`: Calls `RUST_BINS.map((name) => ({ name, path: findRustBin(name) }))`.
7. Returns `[ ["env:rust", environment], ...computeOwnerFastStamps(root, nonGen, clock, bins), ...com…`.

<details>
<summary>Details & Provenance (`rust.ts:L256-L271`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/rust.ts:256-271` (offsets `9606..10313`, hash `4a805460a30d`)

</details>

### `rustInputs` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `{ key: string | undefined; files: string[]; code: Set<string>; extraFiles: string[]; unresolved: string | undefined; }`

**Execution sequence:**
1. Stores as `{ files, code, extraFiles, environment,…`: Calls `collectRustFiles(ownerDir, kind)`.
2. Sets `key` to `unresolved ? undefined : computeOwnerFingerprint(ownerDir, files, `rust-v6:${enviro…`.
3. Returns `{ key, files, code, extraFiles, unresolved }`.

<details>
<summary>Details & Provenance (`rust.ts:L273-L277`, status: explained)</summary>

- Raw return type: `{ key: string | undefined; files: string[]; code: Set<string>; extraFiles: string[]; unresolved: string | undefined; }`
- Source span: `packages/vibestack/src/targets/rust.ts:273-277` (offsets `10315..10682`, hash `71d838321e2f`)

</details>

### `rustExploreFingerprint` (function)

- **Inputs:** `ownerDir: string`, `mode: TestProfile`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `{ files, environment, unresolved }`: Calls `collectRustFiles(ownerDir, "explore")`.
2. Returns `unresolved ? undefined : computeOwnerFingerprint(ownerDir, files, `rust-explore-v1:${envi…`.

<details>
<summary>Details & Provenance (`rust.ts:L279-L282`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/rust.ts:279-282` (offsets `10684..10966`, hash `0ef9511843f0`)

</details>

### `rustOutcome` (function)

- **Inputs:** `result: StageOutcome`, `inputs: ReturnType<typeof rustInputs>`, `identified: boolean`
- **Contract (declared/inferred):** Returns `StageOutcome`

**Execution sequence:**
1. **If** `!result.ok`:
   1. Returns `result`.
2. Sets `reason` to `inputs.unresolved ?? (!identified ? "tool version unavailable" : undefined)`.
3. Returns `{ ...result, extraFiles: inputs.extraFiles, cacheable: Boolean(result.cacheable && inputs…`.

<details>
<summary>Details & Provenance (`rust.ts:L284-L293`, status: explained)</summary>

- Raw return type: `StageOutcome`
- Source span: `packages/vibestack/src/targets/rust.ts:284-293` (offsets `10968..11438`, hash `0667ba391c42`)

</details>

### `wireJsonLine` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

<details>
<summary>Details & Provenance (`rust.ts:L295-L297`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/rust.ts:295-297` (offsets `11440..11576`, hash `d957e4ee495b`)

</details>

### `toolVersion` (function)

- **Inputs:** `cmd: string`, `args: string[]`, `cwd: string`
- **Contract (declared/inferred):** Returns `Promise<string | undefined>`

**Execution sequence:**
1. Returns result of: Calls `probeToolVersion(findRustBin(cmd), args, cwd)`.

<details>
<summary>Details & Provenance (`rust.ts:L299-L301`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:299-301` (offsets `11578..11729`, hash `157344f7bd50`)

</details>

### `fingerprintRust` (function)

- **Inputs:** `ownerDir: string`, `stage?: "types" | "tests" | "kani" | "verus"`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Sets `auditBin` to `!stage && findRustBin("cargo-audit")`.
3. Sets `denyBin` to `!stage && findRustBin("cargo-deny")`.
4. Sets `types` to `!stage || stage === "types"`.
5. Stores as `[rustcVer, cargoVer, clippyVer, rustfmt…`: **Runs concurrently**: `toolVersion("rustc", ["--version"], cwd)`, `toolVersion("cargo", ["--version"], cwd)`, `types ? toolVersion("cargo", ["clippy", "--version"], cwd) …`, `types ? toolVersion("rustfmt", ["--version"], cwd) : undefi…`, `(!stage || stage === "tests") && findRustBin("cargo-nextest…`, `(!stage || stage === "kani") && findRustBin("cargo-kani") ?…`, `!stage || stage === "verus" ? toolVersion("verus", ["--vers…`, `auditBin ? probeToolVersion(auditBin, ["audit", "--version"…`, `denyBin ? probeToolVersion(denyBin, ["deny", "--version"], …`
6. Sets `extra` to `{}`.
7. **If** `cargoVer`:
   1. Mutates state: extra.cargo = cargoVer.
8. **If** `clippyVer`:
   1. Mutates state: extra.clippy = clippyVer.
9. **If** `rustfmtVer`:
   1. Mutates state: extra.rustfmt = rustfmtVer.
10. **If** `nextestVer`:
   1. Mutates state: extra.nextest = nextestVer.
11. **If** `kaniVer`:
   1. Mutates state: extra.kani = kaniVer.
12. **If** `verusVer`:
   1. Mutates state: extra.verus = verusVer.
13. **If** `auditVer`:
   1. Mutates state: extra.audit = auditVer.
14. **If** `denyVer`:
   1. Mutates state: extra.deny = denyVer.
15. Returns `{ id: "rust", version: rustcVer || "unknown", extra, }`.

<details>
<summary>Details & Provenance (`rust.ts:L303-L333`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/rust.ts:303-333` (offsets `11731..13410`, hash `b83e99fa848a`)

</details>

### `resolveRustReplayArgs` (function)

- **Inputs:** `ownerDir: string`, `frozen: boolean`
- **Contract (declared/inferred):** Returns `string[] | undefined`

**Execution sequence:**
1. Stores as `{ ownerManifest, genManifest, hasOwner,…`: Calls `resolveRustManifests(ownerDir)`.
2. **If** `!hasGen`:
   1. Returns `undefined`.
3. Sets `pkg` to `hasOwner && isGenInWorkspace(ownerDir, ownerManifest) && readRawCargoPackageName(ge…`.
4. Returns `["test", ...(frozen ? ["--locked"] : []), ...(pkg ? ["-p", pkg] : ["--manifest-path", gen…`.

<details>
<summary>Details & Provenance (`rust.ts:L335-L341`, status: explained)</summary>

- Raw return type: `string[] | undefined`
- Source span: `packages/vibestack/src/targets/rust.ts:335-341` (offsets `13412..13912`, hash `7e66bd047aad`)

</details>

### `runRustReplayItems` (function)

- **Inputs:** `items: readonly ReplayItem[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `items.length === 0`:
   1. Returns `void`.
2. Sets `first` to `items[0]!.req`.
3. Stores as `resolved`: Calls `resolveRustReplayArgs(first.ownerDir, Boolean(first.frozen))`.
4. **If** `!resolved`:
   1. Stores as `missing`: Calls `path.join(first.ownerDir, "gen", "Cargo.toml")`.
   2. **Loops (for-of)** over `const item of items`:
      1. Calls `item.resolve({ ok: false, summary: `no generated Rust crate found at ${missing}` })`.
   3. Returns `void`.
5. Stores as `tracePath`: Calls `path.join(cacheDirectory(first.root), `replay-rust-${randomUUID()}.jsonl`)`.
6. Calls `writeWhole(tracePath, items.map((item) => item.traceContent).join(""))`.
7. Stores as `r`: Awaits `runCargoCommand(resolved, first.ownerDir, { VIBESTACK_REPLAY_TRACES: tracePath, VIBESTA…`.
8. Stores as `expected`: Calls `items.reduce((total, item) => total + item.req.traces.length, 0)`.
9. Stores as `replayed`: Calls `/^VibeStack replayed (\d+) traces$/m.exec(r.output)`.
10. **If** `r.ok && (!/test result: ok\. 1 passed; 0 failed/.test(stripVTControlCharacters(…`:
   1. **Loops (for-of)** over `const item of items`:
      1. Calls `item.resolve({ ok: false, summary: `cargo did not confirm execution of all ${expected} …`.
   2. Returns `void`.
11. **If** `r.ok`:
   1. **Loops (for-of)** over `const item of items`:
      1. **If** `item.kept`:
         1. Calls `store(item.req.memory, item.kept, true)`.
      2. Calls `item.resolve({ ok: true, summary: item.okSummary, cacheable: Boolean(item.kept) })`.
   2. Returns `void`.
12. **If** `items.length === 1`:
   1. Calls `items[0]!.resolve({ ok: false, summary: `generated Rust core disagreed with Quint on ${…`.
   2. Returns `void`.
13. Stores as `mid`: Calls `Math.floor(items.length / 2)`.
14. Awaits `runRustReplayItems(items.slice(0, mid))`.
15. Awaits `runRustReplayItems(items.slice(mid))`.

<details>
<summary>Details & Provenance (`rust.ts:L343-L390`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/targets/rust.ts:343-390` (offsets `13914..15881`, hash `2857ca2760ba`)

</details>

### `rustReplayInputs` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ inputs: string; rustc: string; cargo: string; } | undefined>`

**Execution sequence:**
1. Stores as `gen`: Calls `path.join(ownerDir, "gen")`.
2. Stores as `{ files, environment, unresolved }`: Calls `collectRustFiles(gen, "tests", ownerDir)`.
3. **If** `unresolved`:
   1. Returns `undefined`.
4. **Loops (for-of)** over `const file of ["Cargo.toml", "Cargo.lock", ".cargo/config", ".c…`:
   1. Stores as `candidate`: Calls `path.join(ownerDir, file)`.
   2. **If** `!fs.existsSync(candidate)`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L398`).
   3. **If** `untrackedRustInput(ownerDir, candidate, true)`:
      1. Returns `undefined`.
   4. Calls `files.push(candidate)`.
5. Stores as `inputs`: Calls `computeOwnerFingerprint(ownerDir, files, `rust-replay-v3:${environment}`, "tests", "nor…`.
6. Stores as `[rustc, cargo]`: **Runs concurrently**: `["rustc", "cargo"].map((cmd) => toolVersion(cmd, ["--versio…`
7. Returns `inputs && rustc && cargo ? { inputs, rustc, cargo } : undefined`.

<details>
<summary>Details & Provenance (`rust.ts:L392-L405`, status: explained)</summary>

- Raw return type: `Promise<{ inputs: string; rustc: string; cargo: string; } | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:392-405` (offsets `15883..16737`, hash `85f1b902f87d`)

</details>

### `prepareRustReplayItem` (function)

- **Inputs:** `req: ReplayRequest`, `batch: Map<string, ReturnType<typeof rustReplayInputs>>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PreparedReplay>`

**Execution sequence:**
1. Stores as `missing`: Calls `missingReplayEvidence(req)`.
2. **If** `missing`:
   1. Returns `{ immediate: missing }`.
3. Stores as `manifest`: Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
4. **If** `!fs.existsSync(manifest)`:
   1. Returns `{ immediate: { ok: false, summary: `no generated Rust crate found at ${manifest}` } }`.
5. Stores as `lines`: Calls `req.traces.map((trace) => wireJsonLine({ module: req.spec.name, trace }))`.
6. Sets `traceContent` to ``${lines.join("\n")}\n``.
7. Stores as `traceHash`: Calls `digest(traceContent)`.
8. Stores as `dir`: Calls `path.resolve(req.ownerDir)`.
9. Sets `pending` to `batch.get(dir) ?? rustReplayInputs(dir)`.
10. Mutates state: Stores `dir` → `pending` in `batch`.
11. Sets `genInputs` to `pending`.
12. Stores as `relOwner`: Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
13. Sets `kept` to `genInputs ? await entry(req.root, "action", `rust-replay:${relOwner}:${req.spec.nam…`.
14. Sets `okSummary` to ``generated Rust agrees with Quint on ${req.traces.length} traces${req.wireRoundtrip…`.
15. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, cacheable: true } }`.
16. Returns `{ traceContent, kept, okSummary }`.

<details>
<summary>Details & Provenance (`rust.ts:L407-L436`, status: explained)</summary>

- Raw return type: `Promise<PreparedReplay>`
- Source span: `packages/vibestack/src/targets/rust.ts:407-436` (offsets `16739..18245`, hash `dafd8e9255f7`)

</details>

### `replayRustBatch` (exported function)

- **Inputs:** `reqs: readonly ReplayRequest[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome[]>`

**Execution sequence:**
1. Sets `batch` to `new Map<string, ReturnType<typeof rustReplayInputs>>()`.
2. Returns result of: Calls `runGroupedReplayBatch(reqs, (req) => prepareRustReplayItem(req, batch), runRustReplayIt…`.

<details>
<summary>Details & Provenance (`rust.ts:L438-L441`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome[]>`
- Source span: `packages/vibestack/src/targets/rust.ts:438-441` (offsets `18247..18519`, hash `bc8ef7144c21`)

</details>

### `replayRustOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Returns `Promise<StageOutcome>`

**Execution sequence:**
1. Returns `new Promise((resolve, reject) => { pendingReplays.push({ req, resolve, reject }); if (pen…`.

<details>
<summary>Details & Provenance (`rust.ts:L445-L457`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/rust.ts:445-457` (offsets `18650..19172`, hash `1f6994f0a9f8`)

</details>

### `resolveRustManifests` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `{ ownerManifest: any; genManifest: any; hasOwner: any; hasGen: any; }`

**Execution sequence:**
1. Stores as `ownerManifest`: Calls `path.join(ownerDir, "Cargo.toml")`.
2. Stores as `genManifest`: Calls `path.join(ownerDir, "gen", "Cargo.toml")`.
3. Returns `{ ownerManifest, genManifest, hasOwner: fs.existsSync(ownerManifest), hasGen: fs.existsSy…`.

<details>
<summary>Details & Provenance (`rust.ts:L459-L468`, status: explained)</summary>

- Raw return type: `{ ownerManifest: any; genManifest: any; hasOwner: any; hasGen: any; }`
- Source span: `packages/vibestack/src/targets/rust.ts:459-468` (offsets `19174..19484`, hash `87470e38f393`)

</details>

### `runStrictCargoClippy` (exported function)

- **Inputs:** `opts: { readonly targetFlags: readonly string[]; read…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Sets `clippyEnv` to `opts.clippyConfDir ? { CLIPPY_CONF_DIR: opts.clippyConfDir } : undefined`.
2. **If** `opts.clippyConfDir`:
   1. Stores as `single`: Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--all-targets", "--", ...STRICT_CLIPP…`.
   2. **If** `!single.ok`:
      1. Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--all-targets)`, detai…`.
   **Otherwise:**
      1. Stores as `strictClippy`: Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--bins", "--", ...STRICT_CLI…`.
      2. **If** `!strictClippy.ok`:
         1. Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib --bins)`, detail…`.
      3. Stores as `testsClippy`: Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--tests", "--", ...STRICT_CLIPPY_TEST…`.
      4. **If** `!testsClippy.ok`:
         1. Returns `{ ok: false, summary: `${opts.testSubject} failed cargo clippy (--tests)`, detail: testsC…`.
3. **If** `opts.denyLibPrint`:
   1. Stores as `libPrint`: Awaits `runCargoCommand( ["clippy", ...opts.targetFlags, "--lib", "--", ...STRICT_CLIPPY_FLAGS,…`.
   2. **If** `!libPrint.ok`:
      1. Returns `{ ok: false, summary: `${opts.subject} failed strict cargo clippy (--lib print bans)`, de…`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`rust.ts:L470-L542`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:470-542` (offsets `19486..21665`, hash `d1b0979e151d`)

</details>

### `resolveVerusTargetFiles` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `ownerManifest`: Calls `path.join(ownerDir, "Cargo.toml")`.
2. Sets `pickRoot` to `(dir: string): string | undefined => { const libRs = path.join(dir, "src", "lib.rs"…`.
3. **If** `fs.existsSync(ownerManifest) && isWorkspaceManifest(ownerManifest)`:
   1. Stores as `genDir`: Calls `path.resolve(ownerDir, "gen")`.
   2. Sets `targets` to `[]`.
   3. **Loops (for-of)** over `const memberDir of new Set([path.resolve(ownerDir), ...parseWorkspac…`:
      1. **If** `path.resolve(memberDir) === genDir`:
         1. **[Opaque expression]** `continue;` (`rust.ts:L557`).
      2. Stores as `rootFile`: Calls `pickRoot(memberDir)`.
      3. **If** `rootFile`:
         1. Calls `targets.push(rootFile)`.
   4. **If** `targets.length > 0`:
      1. Returns `targets`.
4. Stores as `single`: Calls `pickRoot(ownerDir)`.
5. Returns `single ? [single] : []`.

<details>
<summary>Details & Provenance (`rust.ts:L544-L565`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/rust.ts:544-565` (offsets `21667..22616`, hash `35609e098078`)

</details>

### `dirHasKaniHarnesses` (function)

- **Inputs:** `dir: string`, `excludedAbsDirs: ReadonlySet<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!fs.existsSync(dir)`:
   1. Returns `false`.
2. Stores as `resolvedDir`: Calls `path.resolve(dir)`.
3. **Loops (for-of)** over `const rel of collectOwnerFiles(resolvedDir, SKIP_DIRS, (name) …`:
   1. Stores as `abs`: Calls `path.resolve(resolvedDir, rel)`.
   2. Sets `excluded` to `false`.
   3. **Loops (for-of)** over `const ex of excludedAbsDirs`:
      1. **If** `abs === ex || abs.startsWith(`${ex}${path.sep}`)`:
         1. Mutates state: excluded = true.
         2. **[Opaque expression]** `break;` (`rust.ts:L578`).
   4. **If** `excluded`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L581`).
   5. **Runs protected scope** with failure handling:
      1. **If** `KANI_HARNESS_RE.test(fs.readFileSync(abs, "utf8"))`:
         1. Returns `true`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`rust.ts:L585`).
4. Returns `false`.

<details>
<summary>Details & Provenance (`rust.ts:L569-L589`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:569-589` (offsets `22691..23373`, hash `8bc4ada1f0a3`)

</details>

### `resolveKaniTargetInvocations` (exported function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `KaniInvocation[]`

**Execution sequence:**
1. Stores as `{ ownerManifest, genManifest, hasOwner,…`: Calls `resolveRustManifests(ownerDir)`.
2. Stores as `genDir`: Calls `path.resolve(ownerDir, "gen")`.
3. Sets `invocations` to `[]`.
4. **If** `hasOwner && isWorkspaceManifest(ownerManifest)`:
   1. Stores as `memberDirs`: Calls `parseWorkspaceMemberDirs(ownerDir, ownerManifest)`.
   2. Sets `excludedForRoot` to `new Set<string>([genDir, ...memberDirs.map((d) => path.resolve(d))])`.
   3. Sets `workspacePkgs` to `[]`.
   4. Sets `seenPkgs` to `new Set<string>()`.
   5. Sets `addPkg` to `(manifestPath: string) => { const pkg = readRawCargoPackageName(manifestPath); if (…`.
   6. Stores as `rootPkg`: Calls `readRawCargoPackageName(ownerManifest)`.
   7. **If** `rootPkg && dirHasKaniHarnesses(ownerDir, excludedForRoot)`:
      1. Calls `addPkg(ownerManifest)`.
   8. **Loops (for-of)** over `const memberDir of memberDirs`:
      1. **If** `dirHasKaniHarnesses(memberDir)`:
         1. Calls `addPkg(path.join(memberDir, "Cargo.toml"))`.
   9. **Loops (for-of)** over `const pkg of workspacePkgs`:
      1. Calls `invocations.push({ args: ["kani", "-p", pkg], label: pkg })`.
   10. **If** `hasGen && !isGenInWorkspace(ownerDir, ownerManifest) && dirHasKaniHarnesses(gen…`:
      1. Calls `invocations.push({ args: ["kani", "--manifest-path", genManifest], label: readRawCargoP…`.
   11. Returns `invocations`.
5. **If** `hasOwner && dirHasKaniHarnesses(ownerDir, new Set([genDir]))`:
   1. Calls `invocations.push({ args: ["kani", "--manifest-path", ownerManifest], label: readRawCarg…`.
6. **If** `hasGen && dirHasKaniHarnesses(genDir)`:
   1. Calls `invocations.push({ args: ["kani", "--manifest-path", genManifest], label: readRawCargoP…`.
7. Returns `invocations`.

<details>
<summary>Details & Provenance (`rust.ts:L596-L645`, status: explained)</summary>

- Raw return type: `KaniInvocation[]`
- Source span: `packages/vibestack/src/targets/rust.ts:596-645` (offsets `23465..25399`, hash `5ebfbe71ffd3`)

</details>

### `runKaniOrVerusVerify` (exported function)

- **Inputs:** `opts: { readonly mode: "kani" | "verus"; readonly req…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Sets `{ mode, req, kept, allowMissingLocally,…` to `opts`.
2. **If** `mode === "kani"`:
   1. **If** `!findRustBin("cargo-kani")`:
      1. Sets `strict` to `!allowMissingLocally || Boolean(process.env.CI)`.
      2. Returns `{ ok: !strict, summary: strict ? "cargo-kani is not installed" : "Kani skipped (not insta…`.
   2. **If** `kaniInvocations !== undefined && kaniInvocations.length === 0`:
      1. Returns `{ ok: false, summary: "no Kani harnesses (#[cfg(kani)] / #[kani::proof]) found", detail: …`.
   3. Sets `runs` to `kaniInvocations ?? [{ args: kaniArgs, label: "" }]`.
   4. Stores as `genManifest`: Calls `path.join(req.ownerDir, "gen", "Cargo.toml")`.
   5. Stores as `pkg`: Calls `readRawCargoPackageName(genManifest)`.
   6. Sets `generatedRun` to `({ args }: KaniInvocation) => args.includes(genManifest) || Boolean(pkg && args.inc…`.
   7. Stores as `generated`: Calls `runs.some(generatedRun)`.
   8. Sets `expected` to `opts.kaniOrigins ?? (generated ? rustKaniOrigins(req.ownerDir, req.models) : new Ma…`.
   9. **If** `!generated && expected.size`:
      1. Returns `{ ok: false, summary: "Kani did not select the generated crate", detail: "Check the Cargo…`.
   10. Sets `bounds` to `generated ? ' Generated harnesses check initialization, single transitions and laws…`.
   11. Sets `cached` to `kept && recall<number>(req.memory, kept)`.
   12. **If** `cached && Number.isSafeInteger(cached) && cached >= Math.max(expected.size, run…`:
      1. Returns `{ ok: true, summary: `Kani verified ${cached} harnesses (cached).${bounds}`, detail: "", …`.
   13. Sets `labels` to `[]`.
   14. Sets `verified` to `0`.
   15. **Loops (for-of)** over `const inv of runs`:
      1. Stores as `manifestIndex`: Calls `inv.args.indexOf("--manifest-path")`.
      2. Sets `dir` to `manifestIndex < 0 ? req.ownerDir : path.dirname(inv.args[manifestIndex + 1]!)`.
      3. Stores as `lock`: Calls `path.join(dir, "Cargo.lock")`.
      4. Sets `locked` to `req.frozen ? fileDigestIfExists(lock) : undefined`.
      5. **If** `req.frozen`:
         1. **If** `!locked`:
            1. Returns result of: Calls `missingFrozenCargoLockOutcome(path.relative(req.ownerDir, lock))`.
         2. Stores as `tree`: Awaits `runCargoCommand(["tree", "--locked", "--depth", "0", ...inv.args.slice(1)], req.ownerDi…`.
         3. **If** `!tree.ok`:
            1. Returns `{ ok: false, summary: "Cargo.lock validation failed before Kani", detail: tree.output, ca…`.
      6. Sets `args` to `[...inv.args, "--output-format", "terse"]`.
      7. Stores as `r`: Awaits `runCargoCommand(args, req.ownerDir, undefined, req.memory.actionSignal)`.
      8. **If** `locked && locked !== fileDigestIfExists(lock)`:
         1. Returns `{ ok: false, summary: "Kani changed Cargo.lock under --frozen", detail: r.output, cacheab…`.
      9. **If** `!r.ok`:
         1. Stores as `failures`: Calls `[...r.output.matchAll(/^Verification failed for - (\S+)\s*$/gm)] .map((match) => match[…`.
         2. Stores as `hints`: Calls `failures.map((name) => `${expected.get(name)}\n cargo kani --manifest-path gen/Cargo.to…`.
         3. Returns `{ ok: false, summary: inv.label ? `Kani verification failed (${inv.label})` : "Kani verif…`.
      10. Stores as `summary`: Calls `/^Complete - ([1-9]\d*) successfully verified harnesses, 0 failures, (\d+) total\.$/m.e…`.
      11. **If** `!summary || summary[1] !== summary[2]`:
         1. Returns `{ ok: false, summary: `Kani did not confirm any complete proof run${inv.label ? ` (${inv.…`.
      12. **If** `generatedRun(inv) && expected.size`:
         1. Sets `checked` to `new Set([...r.output.matchAll(/^(?:Thread \d+: )?Checking harness (\S+)\.\.\.$/gm)]…`.
         2. Stores as `missing`: Calls `[...expected].filter(([name]) => !checked.has(name))`.
         3. **If** `missing.length || Number(summary[1]) < expected.size`:
            1. Returns `{ ok: false, summary: "Kani did not confirm every generated proof", detail: [ "Remove har…`.
      13. Mutates state: verified += Number(summary[1]).
      14. **If** `inv.label`:
         1. Calls `labels.push(inv.label)`.
   16. **If** `kept`:
      1. Calls `store(req.memory, kept, verified)`.
   17. Returns `{ ok: true, summary: `Kani verified ${verified} harnesses${labels.length ? ` (${labels.jo…`.
3. Stores as `verusExe`: Calls `findRustBin("verus")`.
4. **If** `!verusExe`:
   1. Sets `strict` to `!allowMissingLocally || Boolean(process.env.CI)`.
   2. Returns `{ ok: !strict, summary: strict ? "verus is not installed" : "Verus skipped (not installed…`.
5. Stores as `targetFiles`: Calls `resolveVerusTargetFiles(req.ownerDir)`.
6. **If** `targetFiles.length === 0`:
   1. Returns `{ ok: false, summary: "no src/lib.rs or src/main.rs found for Verus verification", detail…`.
7. Sets `cached` to `kept && recall<number>(req.memory, kept)`.
8. **If** `cached && Number.isSafeInteger(cached) && cached > 0`:
   1. Returns `{ ok: true, summary: `Verus verified ${cached} functions (cached)`, detail: "", cacheable…`.
9. Sets `verified` to `0`.
10. **Loops (for-of)** over `const targetFile of targetFiles`:
   1. Sets `args` to `path.basename(targetFile) === "lib.rs" ? ["--crate-type=lib", targetFile] : [target…`.
   2. Stores as `result`: Awaits `exec(verusExe, args, req.ownerDir, process.env, undefined, req.memory.actionSignal)`.
   3. Stores as `detail`: Calls ``${result.stdout}\n${result.stderr}`.trim()`.
   4. Sets `count` to `/^verification results:: ([1-9]\d*) verified, 0 errors$/m.exec(detail)?.[1]`.
   5. **If** `result.status !== 0 || result.stopped || !count`:
      1. Sets `reason` to `result.status !== 0 || result.stopped ? "verification failed" : "did not confirm an…`.
      2. Sets `hint` to `!count && result.status === 0 && !result.stopped ? "Include proof functions in a ve…`.
      3. Returns `{ ok: false, summary: `Verus ${reason} (${path.relative(req.ownerDir, targetFile)})`, det…`.
   6. Mutates state: verified += Number(count).
11. **If** `kept`:
   1. Calls `store(req.memory, kept, verified)`.
12. Returns `{ ok: true, summary: `Verus verified ${verified} functions`, detail: "", cacheable: true }`.

<details>
<summary>Details & Provenance (`rust.ts:L647-L807`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/rust.ts:647-807` (offsets `25401..34067`, hash `3cd92ed74282`)

</details>

### `isRustAuditOfflineSkip` (function)

- **Inputs:** `output: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `!RUST_ADVISORY_RE.test(output) && RUST_AUDIT_OFFLINE_RE.test(output)`.

<details>
<summary>Details & Provenance (`rust.ts:L812-L814`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/rust.ts:812-814` (offsets `34402..34541`, hash `00661247d455`)

</details>

### `runRustAdvisoryTool` (function)

- **Inputs:** `bin: string`, `args: string[]`, `ownerDir: string`, `summary: string`, `required: boolean`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `r`: Awaits `exec(bin, args, ownerDir, process.env, undefined, signal)`.
2. Stores as `out`: Calls ``${r.stdout}\n${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()`.
3. **If** `(r.status !== 0 || r.stopped) && (required || !isRustAuditOfflineSkip(out))`:
   1. Returns `{ ok: false, summary, detail: out, cacheable: false }`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`rust.ts:L816-L830`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:816-830` (offsets `34543..35073`, hash `2e8ce9612cd5`)

</details>

### `runRustAuditCheck` (function)

- **Inputs:** `ownerDir: string`, `signal?: AbortSignal`, `opts: { readonly required?: boolean; readonly require…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `required`: Calls `Boolean(opts.required)`.
2. Stores as `requireDeny`: Calls `Boolean(opts.requireDeny)`.
3. Stores as `auditBin`: Calls `findRustBin("cargo-audit")`.
4. Stores as `denyBin`: Calls `findRustBin("cargo-deny")`.
5. **If** `requireDeny && !denyBin`:
   1. Returns `{ ok: false, summary: "cargo-deny is required by deny.toml but not installed", detail: "I…`.
6. **If** `required && !auditBin && !denyBin`:
   1. Returns `{ ok: false, summary: "cargo-audit or cargo-deny is required but neither is installed", d…`.
7. **If** `auditBin`:
   1. Sets `args` to `["audit", ...(process.env.VIBESTACK_OFFLINE ? ["--no-fetch"] : [])]`.
   2. Stores as `failure`: Awaits `runRustAdvisoryTool(auditBin, args, ownerDir, "Rust crate failed cargo audit", required…`.
   3. **If** `failure`:
      1. Returns `failure`.
8. **If** `denyBin && (!auditBin || requireDeny || fs.existsSync(path.join(ownerDir, "deny…`:
   1. Sets `args` to `["deny", "check", "advisories", ...(process.env.VIBESTACK_OFFLINE ? ["--offline"] :…`.
   2. Stores as `failure`: Awaits `runRustAdvisoryTool(denyBin, args, ownerDir, "Rust crate failed cargo deny check adviso…`.
   3. **If** `failure`:
      1. Returns `failure`.
9. Returns `undefined`.

<details>
<summary>Details & Provenance (`rust.ts:L832-L872`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:832-872` (offsets `35075..36735`, hash `418305ef328c`)

</details>

### `buildRustTestEnv` (function)

- **Inputs:** `mode: TestProfile`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `mode !== "nightly"`:
   1. Returns `undefined`.
2. Returns `{ VIBESTACK_NIGHTLY: "1", PROPTEST_CASES: process.env.PROPTEST_CASES || NIGHTLY_PROPTEST_…`.

<details>
<summary>Details & Provenance (`rust.ts:L874-L880`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/rust.ts:874-880` (offsets `36737..36978`, hash `7c447eb29053`)

</details>

### `appendRustWorkerArgs` (function)

- **Inputs:** `args: string[]`, `isNextest: boolean`, `maxWorkers: number | undefined`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!maxWorkers || !Number.isInteger(maxWorkers) || maxWorkers < 1`:
   1. Returns `void`.
2. Sets `cap` to `(raw: string | undefined, automatic?: string) => { if (raw === undefined || raw ===…`.
3. Stores as `builds`: Calls `cap(process.env.CARGO_BUILD_JOBS, "default")`.
4. Sets `tests` to `isNextest ? cap(process.env.NEXTEST_TEST_THREADS, "num-cpus") : cap(process.env.RUS…`.
5. **If** `builds`:
   1. Calls `args.push(isNextest ? "--build-jobs" : "-j", builds)`.
6. **If** `tests`:
   1. **If** `isNextest`:
      1. Calls `args.push("--test-threads", tests)`.
      **Otherwise:**
         1. Calls `args.push("--", `--test-threads=${tests}`)`.

<details>
<summary>Details & Provenance (`rust.ts:L882-L899`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/rust.ts:882-899` (offsets `36980..37995`, hash `7ece811fff4d`)

</details>

### `missingFrozenCargoLockOutcome` (function)

- **Inputs:** `lockLabel: string`
- **Contract (declared/inferred):** Returns `StageOutcome`

**Execution sequence:**
1. Returns `{ ok: false, summary: `${lockLabel} is missing under --frozen`, detail: `Generate and com…`.

<details>
<summary>Details & Provenance (`rust.ts:L901-L908`, status: explained)</summary>

- Raw return type: `StageOutcome`
- Source span: `packages/vibestack/src/targets/rust.ts:901-908` (offsets `37997..38305`, hash `c729aa6aa6be`)

</details>

### `typecheckRustOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `{ ownerManifest, genManifest, hasOwner,…`: Calls `resolveRustManifests(req.ownerDir)`.
2. **If** `!hasOwner && !hasGen`:
   1. Returns `undefined`.
3. Stores as `frozen`: Calls `Boolean(req.frozen)`.
4. Stores as `skipFormat`: Calls `isFormatSkipped(req.owner.stages)`.
5. Sets `skipAudit` to `req.owner.stages.audit === "skip"`.
6. Sets `auditRequired` to `!skipAudit && req.owner.stages.verify === "audit"`.
7. Stores as `hasDenyToml`: Calls `fs.existsSync(path.join(req.ownerDir, "deny.toml"))`.
8. Sets `hasCargoLock` to `hasOwner && fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
9. **If** `frozen && hasOwner && !hasCargoLock`:
   1. Returns result of: Calls `missingFrozenCargoLockOutcome()`.
10. **If** `auditRequired && hasOwner && !hasCargoLock`:
   1. Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…`.
11. Sets `useLocked` to `frozen && hasCargoLock`.
12. Sets `liveAudit` to `!skipAudit && hasCargoLock && Boolean(auditRequired || hasDenyToml || findRustBin("…`.
13. Sets `audit` to `() => liveAudit ? runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { requir…`.
14. Sets `fmtArgs` to `!skipFormat && hasOwner ? resolveUserCargoFmtArgs(req.ownerDir, ownerManifest) : un…`.
15. Stores as `fp`: Awaits `fingerprintRust(req.ownerDir, "types")`.
16. Stores as `identified`: Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && fp.extra.clippy && (!fmtArgs || …`.
17. Stores as `inputs`: Calls `rustInputs(req.ownerDir, "types", "normal")`.
18. Sets `kept` to `identified && inputs.key ? await entry(req.root, "types", req.dirPrefix, { format: …`.
19. Sets `success` to `() => rustOutcome({ ok: true, summary: "Rust crate passes policy lint and cargo cli…`.
20. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `(await audit()) ?? success()`.
21. Sets `targetFlags` to `[ ...(hasOwner ? (isWorkspaceManifest(ownerManifest) ? ["--workspace"] : ["--manife…`.
22. **If** `fmtArgs && !findRustBin("rustfmt")`:
   1. Returns `{ ok: false, summary: "rustfmt is not installed", detail: "Install rustfmt with `rustup c…`.
23. Stores as `clippyConfDir`: Calls `ensureClippyConfDir(req.root, req.ownerDir)`.
24. Stores as `denyLibPrint`: Calls `hasRustLibTarget(req.ownerDir, ownerManifest, hasOwner, hasGen)`.
25. Stores as `[policyFailure, fmtRes, clippyFailure, …`: **Runs concurrently**: `policyLintStageFailure(req.ownerDir, "rust")`, `fmtArgs ? runCargoCommand(fmtArgs, req.ownerDir, undefined,…`, `runStrictCargoClippy({ targetFlags, ownerDir: req.ownerDir,…`, `audit()`
26. **If** `policyFailure`:
   1. Returns `policyFailure`.
27. **If** `fmtRes && !fmtRes.ok`:
   1. Returns `{ ok: false, summary: "Rust crate failed cargo fmt --check", detail: fmtRes.output, cache…`.
28. **If** `clippyFailure`:
   1. Returns `clippyFailure`.
29. **If** `kept`:
   1. Calls `store(req.memory, kept, true)`.
30. Returns `auditFailure ?? success()`.

<details>
<summary>Details & Provenance (`rust.ts:L910-L1003`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:910-1003` (offsets `38307..42032`, hash `43fb4b04e172`)

</details>

### `rustTestSubcommand` (function)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `findRustBin("cargo-nextest") ? ["nextest", "run", "--no-tests=warn"] : ["test"]`.

<details>
<summary>Details & Provenance (`rust.ts:L1005-L1007`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/rust.ts:1005-1007` (offsets `42034..42167`, hash `a0061e1b2c5c`)

</details>

### `rustTestEvidence` (function)

- **Inputs:** `output: string`, `nextest: boolean`
- **Contract (declared/inferred):** Returns `{ passed: any; names: Set<any>; }`

**Execution sequence:**
1. Stores as `plain`: Calls `stripVTControlCharacters(output)`.
2. Sets `result` to `nextest ? /^ *Summary +\[[^\]]+\] +\d+ tests? run: (\d+) passed\b/gm : /^test resul…`.
3. Stores as `passed`: Calls `[...plain.matchAll(result)].reduce((n, m) => n + Number(m[1]), 0)`.
4. Sets `names` to `nextest ? /^ *(?:PASS|LEAK|FLAKY(?: \d+\/\d+)?|TRY \d+ PASS) +\[.*\] .+ (\w+)$/gm :…`.
5. Returns `{ passed, names: new Set([...plain.matchAll(names)].map((m) => m[1])) }`.

<details>
<summary>Details & Provenance (`rust.ts:L1009-L1019`, status: explained)</summary>

- Raw return type: `{ passed: any; names: Set<any>; }`
- Source span: `packages/vibestack/src/targets/rust.ts:1009-1019` (offsets `42169..42728`, hash `64356a98b76a`)

</details>

### `rustProjectTests` (function)

- **Inputs:** `ownerDir: string`, `files: ReadonlySet<string>`, `properties: readonly string[]`
- **Contract (declared/inferred):** Returns `{ authored: boolean; collision: boolean; }`

**Execution sequence:**
1. Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
2. Sets `authored` to `false`.
3. Sets `collision` to `false`.
4. **Loops (for-of)** over `const file of files`:
   1. **If** `path.resolve(file).startsWith(genPrefix)`:
      1. **[Opaque expression]** `continue;` (`rust.ts:L1026`).
   2. Stores as `text`: Calls `fs.readFileSync(file, "utf8")`.
   3. **If** `!authored && text.includes("test")`:
      1. Mutates state: authored = /#\s*\[\s*(?:\w+::)*(?:test|rstest|test_case|proptest)\s*[\….
   4. **If** `!collision`:
      1. Mutates state: collision = properties.some((name) => text.includes(name)).
   5. **If** `authored && (collision || !properties.length)`:
      1. **[Opaque expression]** `break;` (`rust.ts:L1030`).
5. Returns `{ authored, collision }`.

<details>
<summary>Details & Provenance (`rust.ts:L1021-L1033`, status: explained)</summary>

- Raw return type: `{ authored: boolean; collision: boolean; }`
- Source span: `packages/vibestack/src/targets/rust.ts:1021-1033` (offsets `42730..43427`, hash `ebf9fe32c4aa`)

</details>

### `testRustOwner` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `{ ownerManifest, genManifest, hasOwner,…`: Calls `resolveRustManifests(req.ownerDir)`.
2. Sets `wantsProptest` to `req.owner.faces.proptest !== false`.
3. Stores as `propertyFile`: Calls `path.join(req.ownerDir, "gen", "tests", "properties.rs")`.
4. Sets `hasGenProps` to `hasGen && wantsProptest && fs.existsSync(propertyFile)`.
5. **If** `!hasOwner && !hasGenProps`:
   1. Returns `undefined`.
6. Stores as `frozen`: Calls `Boolean(req.frozen)`.
7. Sets `hasCargoLock` to `hasOwner && fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`.
8. **If** `frozen && hasOwner && !hasCargoLock`:
   1. Returns result of: Calls `missingFrozenCargoLockOutcome()`.
9. Sets `useLocked` to `frozen && hasCargoLock`.
10. Stores as `testEnv`: Calls `buildRustTestEnv(req.mode)`.
11. Stores as `subcmd`: Calls `rustTestSubcommand()`.
12. Sets `isNextest` to `subcmd[0] === "nextest"`.
13. Stores as `fp`: Awaits `fingerprintRust(req.ownerDir, "tests")`.
14. Stores as `identified`: Calls `Boolean(fp.version !== "unknown" && fp.extra?.cargo && (!isNextest || fp.extra.nextest))`.
15. Stores as `inputs`: Calls `rustInputs(req.ownerDir, "tests", req.mode)`.
16. Sets `key` to `inputs.key`.
17. Sets `kept` to `!req.fresh && identified && key ? await withTestsTools(false, () => entry(req.root,…`.
18. Sets `cached` to `kept && recall<number>(req.memory, kept)`.
19. **If** `cached && Number.isSafeInteger(cached) && cached > 0`:
   1. Returns result of: Calls `rustOutcome({ ok: true, summary: `Rust tests pass (cached, ${cached} passed)`, detail: …`.
20. Sets `isWorkspace` to `hasOwner && isWorkspaceManifest(ownerManifest)`.
21. Sets `genIncludedInWorkspace` to `isWorkspace && isGenInWorkspace(req.ownerDir, ownerManifest)`.
22. Sets `hasDoctests` to `hasOwner && workspaceHasDoctests(req.ownerDir, inputs.files)`.
23. Sets `properties` to `hasGenProps ? [...fs.readFileSync(propertyFile, "utf8").matchAll(/#\[test\]\s*fn (\…`.
24. Stores as `project`: Calls `rustProjectTests(req.ownerDir, inputs.code, genIncludedInWorkspace ? properties : [])`.
25. Sets `separate` to `project.collision && readRawCargoPackageName(genManifest)`.
26. **If** `project.collision && !separate`:
   1. Returns `{ ok: false, summary: "Cannot identify the generated property test package", detail: "Rer…`.
27. Sets `authored` to `0`.
28. Sets `confirmed` to `new Set<string>()`.
29. Sets `count` to `(output: string, generated: boolean) => { const { passed, names } = rustTestEvidenc…`.
30. **If** `hasOwner`:
   1. Sets `args` to `isWorkspace ? [...subcmd, "--workspace"] : [...subcmd, "--manifest-path", ownerMani…`.
   2. **If** `separate`:
      1. Calls `args.push("--exclude", separate)`.
   3. **If** `useLocked`:
      1. Calls `args.push("--locked")`.
   4. **If** `!isNextest && !hasDoctests`:
      1. Calls `args.push("--all-targets")`.
   5. **If** `isNextest && genIncludedInWorkspace`:
      1. Calls `args.push("--status-level", "pass")`.
   6. Calls `appendRustWorkerArgs(args, isNextest, req.maxWorkers)`.
   7. Stores as `r`: Awaits `runCargoCommand(args, req.ownerDir, testEnv, req.memory.actionSignal)`.
   8. **If** `!r.ok`:
      1. Returns `{ ok: false, summary: "Rust tests failed", detail: r.output, cacheable: false }`.
   9. Calls `count(r.output, genIncludedInWorkspace && !separate)`.
   10. **If** `isNextest && hasDoctests`:
      1. Sets `docArgs` to `isWorkspace ? ["test", "--workspace", "--doc"] : ["test", "--manifest-path", ownerM…`.
      2. **If** `useLocked`:
         1. Calls `docArgs.push("--locked")`.
      3. Calls `appendRustWorkerArgs(docArgs, false, req.maxWorkers)`.
      4. Stores as `docRes`: Awaits `runCargoCommand(docArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
      5. **If** `!docRes.ok`:
         1. Returns `{ ok: false, summary: "Rust doctests failed", detail: docRes.output, cacheable: false }`.
      6. Mutates state: authored += rustTestEvidence(docRes.output, false).passed.
31. **If** `hasGenProps && (!genIncludedInWorkspace || separate)`:
   1. Sets `hasGenLock` to `genIncludedInWorkspace ? hasCargoLock : fs.existsSync(path.join(req.ownerDir, "gen"…`.
   2. **If** `frozen && !hasGenLock`:
      1. Returns result of: Calls `missingFrozenCargoLockOutcome("gen/Cargo.lock")`.
   3. Sets `genArgs` to `[...subcmd, "--manifest-path", genManifest, ...(frozen && hasGenLock ? ["--locked"]…`.
   4. **If** `!separate`:
      1. Calls `genArgs.push("--test", "properties")`.
      **Otherwise:**
         1. **If** `!isNextest && !hasDoctests`:
            1. Calls `genArgs.push("--all-targets")`.
   5. **If** `isNextest`:
      1. Calls `genArgs.push("--status-level", "pass")`.
   6. Calls `appendRustWorkerArgs(genArgs, isNextest, req.maxWorkers)`.
   7. Stores as `propRes`: Awaits `runCargoCommand(genArgs, req.ownerDir, testEnv, req.memory.actionSignal)`.
   8. **If** `!propRes.ok`:
      1. Returns `{ ok: false, summary: "Rust generated property tests failed", detail: propRes.output, cac…`.
   9. Calls `count(propRes.output, true)`.
32. **If** `hasGenProps && (!properties.length || confirmed.size !== properties.length)`:
   1. Stores as `missing`: Calls `properties.filter((name) => !confirmed.has(name))`.
   2. Returns `{ ok: false, summary: "Rust did not confirm every generated property test", detail: `Chec…`.
33. Sets `passed` to `authored + confirmed.size`.
34. **If** `authored < 0 || !passed || (!authored && hasOwner && project.authored)`:
   1. Returns `{ ok: false, summary: "Rust did not confirm execution of project tests", detail: "Check f…`.
35. **If** `kept`:
   1. Calls `store(req.memory, kept, passed)`.
36. Returns result of: Calls `rustOutcome({ ok: true, summary: `Rust tests pass${isNextest ? (hasDoctests ? " (nextes…`.

<details>
<summary>Details & Provenance (`rust.ts:L1035-L1152`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:1035-1152` (offsets `43429..49657`, hash `978921bba3cd`)

</details>

### `verifyRustOwner` (function)

- **Inputs:** `req: VerifyRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Sets `mode` to `req.owner.stages.verify`.
2. **If** `mode !== "kani" && mode !== "verus" && mode !== "audit"`:
   1. Returns `undefined`.
3. **If** `mode === "audit"`:
   1. **If** `!fs.existsSync(path.join(req.ownerDir, "Cargo.lock"))`:
      1. Returns `{ ok: false, summary: "Cargo.lock is required for Rust advisory audit", detail: "Generate…`.
   2. Stores as `failure`: Awaits `runRustAuditCheck(req.ownerDir, req.memory.actionSignal, { required: true, requireDeny:…`.
   3. **If** `failure`:
      1. Returns `failure`.
   4. Returns `{ ok: true, summary: "Rust advisories verified", detail: "", cacheable: false }`.
4. Stores as `fp`: Awaits `fingerprintRust(req.ownerDir, mode)`.
5. Stores as `identified`: Calls `Boolean(fp.extra?.[mode] && (mode !== "kani" || (fp.extra.cargo && fp.version !== "unkn…`.
6. Stores as `inputs`: Calls `rustInputs(req.ownerDir, "types", "normal")`.
7. Sets `kaniInvocations` to `mode === "kani" ? resolveKaniTargetInvocations(req.ownerDir) : undefined`.
8. Sets `kaniOrigins` to `mode === "kani" ? rustKaniOrigins(req.ownerDir, req.models) : undefined`.
9. Sets `kept` to `identified && inputs.key ? await entry(req.root, "action", `rust-verify:${req.dirPr…`.
10. Stores as `ownerManifest`: Calls `path.join(req.ownerDir, "Cargo.toml")`.
11. Sets `kaniArgs` to `fs.existsSync(ownerManifest) && isWorkspaceManifest(ownerManifest) ? ["kani", "--wo…`.
12. Stores as `result`: Awaits `runKaniOrVerusVerify({ mode, req, kept, allowMissingLocally: false, kaniArgs, kaniInvoc…`.
13. Returns result of: Calls `rustOutcome(result, inputs, identified)`.

<details>
<summary>Details & Provenance (`rust.ts:L1154-L1196`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/rust.ts:1154-1196` (offsets `49659..51939`, hash `033cadfb7045`)

</details>

### `rustTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `rustTarget` to `{ id: "rust", label: "Rust", mode: "native-core", extensions: RUST_EXTENSIONS, mani…`.

<details>
<summary>Details & Provenance (`rust.ts:L1198-L1216`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/rust.ts:1198-1216` (offsets `51941..52553`, hash `cc7d47dd7528`)

</details>
