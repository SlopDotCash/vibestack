# Module Specification: `stamps.ts`

- **Source:** `packages/vibestack/src/targets/stamps.ts` (TypeScript, rev `92d5563ded5b`)
- **Coverage:** 30 explained · 0 partial · 0 opaque (30 declarations)

## Behaviors

### `sameEntries` (exported function)

- **Inputs:** `a: readonly [string, string][]`, `b: readonly [string, string][]`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `a.length !== b.length`:
   1. Returns `false`.
2. **Loops (for)** over `let i = 0; i < a.length; i++`:
   1. **If** `a[i][0] !== b[i][0] || a[i][1] !== b[i][1]`:
      1. Returns `false`.
3. Returns `true`.

<details>
<summary>Details & Provenance (`stamps.ts:L9-L13`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/stamps.ts:9-13` (offsets `291..552`, hash `45392914b12a`)

</details>

### `POLYGLOT_TARGET_MANIFESTS` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<Partial<Record<TargetLang, readonly string[]>>>`

**Execution sequence:**
1. Sets `POLYGLOT_TARGET_MANIFESTS` to `{ rust: ["Cargo.toml"], python: ["pyproject.toml"], solidity: ["foundry.toml", "rem…`.

<details>
<summary>Details & Provenance (`stamps.ts:L15-L22`, status: explained)</summary>

- Raw return type: `Readonly<Partial<Record<TargetLang, readonly string[]>>>`
- Source span: `packages/vibestack/src/targets/stamps.ts:15-22` (offsets `554..933`, hash `4e573199d6f9`)

</details>

### `isPythonInput` (exported function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/\.(?:pyi?|html?|[cm]?js|css|jinja2?|j2)$/i.test(name) || PYTEST_CONFIG_FILES.has(name) |…`.

<details>
<summary>Details & Provenance (`stamps.ts:L68-L71`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/stamps.ts:68-71` (offsets `1720..1915`, hash `07195f5f6939`)

</details>

### `inheritedPytestFiles` (exported function)

- **Inputs:** `root: string`, `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `project`: Calls `path.resolve(root)`.
2. Sets `inherited` to `[]`.
3. **Loops (for)** over `let current = path.resolve(ow…; current !== project && curren…; `:
   1. Mutates state: current = path.dirname(current).
   2. **Loops (for-of)** over `const name of INHERITED_PYTEST_FILES`:
      1. Stores as `file`: Calls `path.join(current, name)`.
      2. **If** `fs.statSync(file, { throwIfNoEntry: false })?.isFile()`:
         1. Calls `inherited.push(file)`.
4. Returns `inherited`.

<details>
<summary>Details & Provenance (`stamps.ts:L75-L86`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/stamps.ts:75-86` (offsets `1990..2499`, hash `f6130b63fe37`)

</details>

### `pageEnvironment` (exported function)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `keys` to `["VIBESTACK_EXPLORE_DEV", ...Object.keys(process.env).filter((key) => key.startsWit…`.
2. Returns result of: Calls `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

<details>
<summary>Details & Provenance (`stamps.ts:L104-L107`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/stamps.ts:104-107` (offsets `3552..3828`, hash `25f0d0aad8fb`)

</details>

### `targetEnvironment` (exported function)

- **Inputs:** `lang: TargetLang`, `tests: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `keys` to `lang === "rust" || lang === "solana" ? [...RUST_ENV, ...Object.keys(process.env).fi…`.
2. **If** `tests`:
   1. Calls `keys.push("VIBESTACK_NIGHTLY")`.
3. Returns result of: Calls `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

<details>
<summary>Details & Provenance (`stamps.ts:L109-L120`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/stamps.ts:109-120` (offsets `3830..4596`, hash `308f0226bf8f`)

</details>

### `RUST_BINS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "cargo-deny", "cargo-kani", "verus"]`

**Execution sequence:**
1. Sets `RUST_BINS` to `["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "carg…`.

<details>
<summary>Details & Provenance (`stamps.ts:L122`, status: explained)</summary>

- Raw return type: `readonly ["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "cargo-deny", "cargo-kani", "verus"]`
- Source span: `packages/vibestack/src/targets/stamps.ts:122-122` (offsets `4598..4747`, hash `6e954d99dbd6`)

</details>

### `PYTHON_BINS` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytest", "semgrep", "crosshair", "pip-audit"]`

**Execution sequence:**
1. Sets `PYTHON_BINS` to `["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytes…`.

<details>
<summary>Details & Provenance (`stamps.ts:L123`, status: explained)</summary>

- Raw return type: `readonly ["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytest", "semgrep", "crosshair", "pip-audit"]`
- Source span: `packages/vibestack/src/targets/stamps.ts:123-123` (offsets `4748..4908`, hash `531275b5390e`)

</details>

### `isExecutableFile` (function)

- **Inputs:** `candidate: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
   2. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`stamps.ts:L129-L136`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/stamps.ts:129-136` (offsets `5310..5475`, hash `8880e14d77c6`)

</details>

### `locateExecutable` (function)

- **Inputs:** `name: string`, `extraDirs: readonly string[]`, `preferExtra: boolean`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `candidates` to `process.platform === "win32" ? [`${name}.exe`, name] : [name]`.
2. Sets `fromExtra` to `() => { for (const dir of extraDirs) { for (const file of candidates) { const full …`.
3. Returns `preferExtra ? (fromExtra() ?? onPath(name)) : (onPath(name) ?? fromExtra())`.

<details>
<summary>Details & Provenance (`stamps.ts:L138-L150`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/stamps.ts:138-150` (offsets `5477..6001`, hash `47c186e5b796`)

</details>

### `walkMatchingFiles` (function)

- **Inputs:** `rootDir: string`, `skipDirs: ReadonlySet<string>`, `matchFile: (name: string) => boolean`, `skipHiddenDirs: boolean`, `links?: string[]`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `collected` to `[]`.
2. Sets `visit` to `(dir: string) => { let items: fs.Dirent[]; try { items = fs.readdirSync(dir, { with…`.
3. Calls `visit(rootDir)`.
4. Returns `collected`.

<details>
<summary>Details & Provenance (`stamps.ts:L152-L181`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/stamps.ts:152-181` (offsets `6003..7010`, hash `089b5b398722`)

</details>

### `stampPaths` (function)

- **Inputs:** `root: string`, `files: readonly string[]`, `clock?: { maxCtimeMs: number }`, `genPrefixes?: readonly string[]`, `bins?: readonly { readonly name: string; readonly path…`, `links?: readonly string[]`
- **Contract (declared/inferred):** Returns `[string, string][]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const file of links ?? []`:
   1. Stores as `stat`: Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })`.
   2. **If** `stat`:
      1. Calls `out.push([`link:${path.relative(root, file).replaceAll(path.sep, "/")}`, formatStamp(st…`.
3. **Loops (for-of)** over `const file of files`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(file, { bigint: true })`.
      2. Sets `resolved` to `clock && genPrefixes?.length ? path.resolve(file) : undefined`.
      3. **If** `clock && (!genPrefixes?.length || !genPrefixes.some((prefix) => resolved!.start…`:
         1. Stores as `ctimeMs`: Calls `Number(stat.ctimeNs / 1_000_000n)`.
         2. **If** `ctimeMs > clock.maxCtimeMs`:
            1. Mutates state: clock.maxCtimeMs = ctimeMs.
      4. Calls `out.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)])`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`stamps.ts:L206`).
4. **If** `bins`:
   1. **Loops (for-of)** over `const { name, path: binPath } of bins`:
      1. **If** `!binPath`:
         1. **[Opaque expression]** `continue;` (`stamps.ts:L211`).
      2. **Runs protected scope** with failure handling:
         1. Stores as `stat`: Calls `fs.statSync(binPath, { bigint: true })`.
         2. **If** `clock`:
            1. Mutates state: clock.maxCtimeMs = Math.max(clock.maxCtimeMs, Number(stat.ctimeNs) / 1e6).
         3. Calls `out.push([`bin:${name}`, formatStamp(stat)])`.
         **On failure** (`any exception`):
            1. **[Opaque expression]** `continue;` (`stamps.ts:L217`).
5. Returns `out`.

<details>
<summary>Details & Provenance (`stamps.ts:L183-L222`, status: explained)</summary>

- Raw return type: `[string, string][]`
- Source span: `packages/vibestack/src/targets/stamps.ts:183-222` (offsets `7012..8482`, hash `2c60f133471f`)

</details>

### `solanaIdlPaths` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `paths` to `new Set<string>()`.
2. Stores as `codamaPath`: Calls `path.join(ownerDir, "codama.json")`.
3. **If** `fs.existsSync(codamaPath)`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(codamaPath, "utf8"))`.
      2. **If** `typeof parsed.idl === "string"`:
         1. Stores as `resolved`: Calls `path.resolve(ownerDir, parsed.idl)`.
         2. **If** `fs.existsSync(resolved)`:
            1. Calls `paths.add(resolved)`.
      **On failure** (`any exception`): handles via `undefined`.
4. Stores as `targetIdl`: Calls `path.join(ownerDir, "target", "idl")`.
5. **If** `fs.existsSync(targetIdl)`:
   1. **Loops (for-of)** over `const entry of fs.readdirSync(targetIdl).sort()`:
      1. **If** `entry.endsWith(".json")`:
         1. Calls `paths.add(path.join(targetIdl, entry))`.
6. Stores as `rootIdl`: Calls `path.join(ownerDir, "idl.json")`.
7. **If** `fs.existsSync(rootIdl)`:
   1. Calls `paths.add(rootIdl)`.
8. Returns `[...paths]`.

<details>
<summary>Details & Provenance (`stamps.ts:L224-L247`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/stamps.ts:224-247` (offsets `8484..9379`, hash `675f197d0cc7`)

</details>

### `rustSettingsFiles` (exported function)

- **Inputs:** `ownerDir: string`, `tests: boolean`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `rustup` to `process.env.RUSTUP_HOME || path.join(os.homedir(), ".rustup")`.
2. Sets `cargo` to `process.env.CARGO_HOME || path.join(os.homedir(), ".cargo")`.
3. Stores as `hashes`: Calls `path.join(rustup, "update-hashes")`.
4. Sets `files` to `[path.join(rustup, "settings.toml"), path.join(cargo, "config.toml"), path.join(car…`.
5. **If** `tests`:
   1. Calls `files.push(path.join(ownerDir, ".config", "nextest.toml"), path.join(ownerDir, "gen", "…`.
   2. **If** `process.env.NEXTEST_USER_CONFIG_FILE`:
      1. Calls `files.push(path.resolve(ownerDir, process.env.NEXTEST_USER_CONFIG_FILE))`.
6. **If** `fs.existsSync(hashes)`:
   1. **Loops (for-of)** over `const name of fs.readdirSync(hashes).sort()`:
      1. Calls `files.push(path.join(hashes, name))`.
7. **Loops (for)** over `let dir = path.resolve(ownerD…; ; dir = path.dirname(dir)`:
   1. **Loops (for-of)** over `const name of ["rust-toolchain.toml", "rust-toolchain", ".cargo…`:
      1. Calls `files.push(path.join(dir, name))`.
   2. **If** `path.dirname(dir) === dir`:
      1. **[Opaque expression]** `break;` (`stamps.ts:L261`).
8. Returns result of: Calls `files.filter((f) => fs.existsSync(f))`.

<details>
<summary>Details & Provenance (`stamps.ts:L249-L264`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/stamps.ts:249-264` (offsets `9381..10463`, hash `e94d6902b92f`)

</details>

### `collectTargetFastStamps` (exported function)

- **Inputs:** `lang: TargetLang`, `ownerDir: string`, `root: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. **If** `!fs.existsSync(ownerDir)`:
   1. Returns `[]`.
2. Stores as `home`: Calls `os.homedir()`.
3. Sets `genPrefix` to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
4. **Matches** `lang`:
   **When** `"rust"`:
      1. Sets `extraDirs` to `[path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(h…`.
      2. Sets `links` to `[]`.
      3. Stores as `walked`: Calls `walkMatchingFiles(ownerDir, RUST_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES.ha…`.
      4. Stores as `files`: Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir, true)])].sort((a, b) => a.locale…`.
      5. Returns result of: Calls `stampPaths(root, files, clock, [genPrefix], RUST_BINS.map((name) => ({ name, path: loca…`.
   **When** `"python"`:
      1. Stores as `venvBin`: Calls `path.join(ownerDir, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.
      2. Sets `extraDirs` to `[venvBin, path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin"…`.
      3. Stores as `rootFiles`: Calls `[ ...inheritedPytestFiles(root, ownerDir), ...PYTHON_ROOT_FILES.map((n) => path.join(ow…`.
      4. Sets `links` to `[]`.
      5. Stores as `walked`: Calls `walkMatchingFiles(ownerDir, PYTHON_SKIP, isPythonInput, true, links)`.
      6. Stores as `unique`: Calls `[...new Set([...rootFiles, ...walked])].sort((a, b) => a.localeCompare(b))`.
      7. Returns result of: Calls `stampPaths(root, unique, clock, [genPrefix], PYTHON_BINS.map((name) => ({ name, path: l…`.
   **When** `"solidity"`:
      1. Sets `extraDirs` to `[ path.join(home, ".foundry", "bin"), path.join(process.env.CARGO_HOME || path.join…`.
      2. Sets `solGenPrefixes` to `[ genPrefix, `${path.resolve(ownerDir, "src", "gen")}${path.sep}`, `${path.resolve(…`.
      3. Stores as `files`: Calls `walkMatchingFiles(ownerDir, SOLIDITY_SKIP, (n) => n.endsWith(".sol") || n === "foundry.…`.
      4. Returns result of: Calls `stampPaths(root, files, clock, solGenPrefixes, SOLIDITY_BINS.map((name) => ({ name, pat…`.
   **When** `"solana"`:
      1. Sets `extraDirs` to `[ path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(…`.
      2. Stores as `walked`: Calls `walkMatchingFiles( ownerDir, SOLANA_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES…`.
      3. Stores as `files`: Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir), ...solanaIdlPaths(ownerDir)])].…`.
      4. Returns result of: Calls `stampPaths(root, files, clock, [genPrefix], SOLANA_BINS.map((name) => ({ name, path: lo…`.
   **When** `"swift"`:
      1. Stores as `files`: Calls `walkMatchingFiles(ownerDir, SWIFT_SKIP, (n) => n.endsWith(".swift") || n === "Package.s…`.
      2. Returns result of: Calls `stampPaths(root, files, clock, [genPrefix], SWIFT_BINS.map((name) => ({ name, path: loc…`.
   **When** `"kotlin"`:
      1. Stores as `files`: Calls `walkMatchingFiles(ownerDir, KOTLIN_SKIP, (n) => n.endsWith(".kt") || n.endsWith(".kts")…`.
      2. Returns result of: Calls `stampPaths(root, files, clock, [genPrefix], KOTLIN_BINS.map((name) => ({ name, path: lo…`.
   **When** `"vibelang"`:
   **When** `"ts"`:
   **When** `"specs-only"`:
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`stamps.ts:L266-L338`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/stamps.ts:266-338` (offsets `10465..14579`, hash `973844a66fe4`)

</details>
