# stamps.ts

*Source: [packages/vibestack/src/targets/stamps.ts](../../../../../packages/vibestack/src/targets/stamps.ts) · TypeScript · rev `92d5563ded5b`*

## Behavior

### `sameEntries(a, b)`

*Takes `a: readonly [string, string][]`, `b: readonly [string, string][]`; returns `boolean`.*

- Returns `false` if `a.length` is not `b.length`.
- **For let i = 0; i < a.length; i++:**
  - Returns `false` if `a[i][0]` is not `b[i][0]` or `a[i][1]` is not `b[i][1]`.
- Returns `true`.

*Source: [stamps.ts:9–13](../../../../../packages/vibestack/src/targets/stamps.ts#L9-L13)*

### `POLYGLOT_TARGET_MANIFESTS`

*Returns `Readonly<Partial<Record<TargetLang, readonly string[]>>>`.*

Computes `POLYGLOT_TARGET_MANIFESTS` as `{ rust: ["Cargo.toml"], python: ["pyproject.toml"], solidity: ["foundry.toml", "rem…`.

*Source: [stamps.ts:15–22](../../../../../packages/vibestack/src/targets/stamps.ts#L15-L22)*

### `isPythonInput(name)`

*Takes `name: string`; returns `boolean`.*

Returns `/\.(?:pyi?|html?|[cm]?js|css|jinja2?|j2)$/i.test(name) || PYTEST_CONFIG_FILES.has(name) |…`.

*Source: [stamps.ts:68–71](../../../../../packages/vibestack/src/targets/stamps.ts#L68-L71)*

### `inheritedPytestFiles(root, ownerDir)`

*Takes `root: string`, `ownerDir: string`; returns `string[]`.*

- Calls `path.resolve(root)` (as `project`).
- Computes `inherited` as `[]`.
- **For let current = path.resolve(ow…; current !== project && curren…; :**
  - Updates `current = path.dirname(current)`.
  - **For const name of INHERITED_PYTEST_FILES:**
    - Calls `path.join(current, name)` (as `file`).
    - If `fs.statSync(file, { throwIfNoEntry: false })?.isFile()`, calls `inherited.push(file)`.
- Returns `inherited`.

*Source: [stamps.ts:75–86](../../../../../packages/vibestack/src/targets/stamps.ts#L75-L86)*

### `pageEnvironment()`

*Returns `string`.*

Computes `keys` as `["VIBESTACK_EXPLORE_DEV", ...Object.keys(process.env).filter((key) => key.startsWit…`, then returns the result of `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:104–107](../../../../../packages/vibestack/src/targets/stamps.ts#L104-L107)*

### `targetEnvironment(lang, tests)`

*Takes `lang: TargetLang`, `tests: boolean`; returns `string`.*

Computes `keys` as `lang === "rust" || lang === "solana" ? [...RUST_ENV, ...Object.keys(process.env).fi…`, if `tests`, calls `keys.push("VIBESTACK_NIGHTLY")`, and returns the result of `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:109–120](../../../../../packages/vibestack/src/targets/stamps.ts#L109-L120)*

### `RUST_BINS`

*Returns `readonly ["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "cargo-deny", "cargo-kani", "verus"]`.*

Computes `RUST_BINS` as `["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "carg…`.

*Source: [stamps.ts:122](../../../../../packages/vibestack/src/targets/stamps.ts#L122)*

### `PYTHON_BINS`

*Returns `readonly ["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytest", "semgrep", "crosshair", "pip-audit"]`.*

Computes `PYTHON_BINS` as `["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytes…`.

*Source: [stamps.ts:123](../../../../../packages/vibestack/src/targets/stamps.ts#L123)*

### `isExecutableFile(candidate)`

*Takes `candidate: string`; returns `boolean`.*

- **Tries the following:**
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [stamps.ts:129–136](../../../../../packages/vibestack/src/targets/stamps.ts#L129-L136)*

### `locateExecutable(name, extraDirs, preferExtra)`

*Takes `name: string`, `extraDirs: readonly string[]`, `preferExtra: boolean`; returns `string | undefined`.*

Computes `candidates` as `process.platform === "win32" ? [`${name}.exe`, name] : [name]`, computes `fromExtra` as `() => { for (const dir of extraDirs) { for (const file of candidates) { const full …`, and returns `preferExtra ? (fromExtra() ?? onPath(name)) : (onPath(name) ?? fromExtra())`.

*Source: [stamps.ts:138–150](../../../../../packages/vibestack/src/targets/stamps.ts#L138-L150)*

### `walkMatchingFiles(rootDir, skipDirs, matchFile, skipHiddenDirs, links?)`

*Takes `rootDir: string`, `skipDirs: ReadonlySet<string>`, `matchFile: (name: string) => boolean`, `skipHiddenDirs: boolean`, `links: string[]`; returns `string[]`.*

Computes `collected` as `[]`, computes `visit` as `(dir: string) => { let items: fs.Dirent[]; try { items = fs.readdirSync(dir, { with…`, calls `visit(rootDir)`, and returns `collected`.

*Source: [stamps.ts:152–181](../../../../../packages/vibestack/src/targets/stamps.ts#L152-L181)*

### `stampPaths(root, files, clock?, genPrefixes?, bins?, links?)`

*Takes `root: string`, `files: readonly string[]`, `clock: { maxCtimeMs: number }`, `genPrefixes: readonly string[]`, `bins: readonly { readonly name: string; readonly path…`, `links: readonly string[]`; returns `[string, string][]`.*

- Computes `out` as `[]`.
- **For const file of links ?? []:**
  - Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })` (as `stat`).
  - If `stat`, calls `out.push([`link:${path.relative(root, file).replaceAll(path.sep, "/")}`, formatStamp(st…`.
- **For const file of files:**
  - **Tries the following:**
    - Calls `fs.statSync(file, { bigint: true })` (as `stat`).
    - Computes `resolved` as `clock && genPrefixes?.length ? path.resolve(file) : undefined`.
    - **If** `clock` and `!genPrefixes?.length` or `!genPrefixes.some((prefix) => resolved!.startsWith(prefix))`:
      - Calls `Number(stat.ctimeNs / 1_000_000n)` (as `ctimeMs`).
      - If `ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = ctimeMs`.
    - Calls `out.push([path.relative(root, file).replaceAll(path.sep, "/"), formatStamp(stat)])`.
    **On failure:**
      - Reads `continue;`.
- **If** `bins`:
  - **For const { name, path: binPath } of bins:**
    - If `binPath` is missing or false, reads `continue;`.
    - **Tries the following:**
      - Calls `fs.statSync(binPath, { bigint: true })` (as `stat`).
      - If `clock`, updates `clock.maxCtimeMs = Math.max(clock.maxCtimeMs, Number(stat.ctimeNs) / 1e6)`.
      - Calls `out.push([`bin:${name}`, formatStamp(stat)])`.
      **On failure:**
        - Reads `continue;`.
- Returns `out`.

*Source: [stamps.ts:183–222](../../../../../packages/vibestack/src/targets/stamps.ts#L183-L222)*

### `solanaIdlPaths(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

- Computes `paths` as `new Set<string>()`.
- Calls `path.join(ownerDir, "codama.json")` (as `codamaPath`).
- **If** `fs.existsSync(codamaPath)`:
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(codamaPath, "utf8"))` (as `parsed`).
    - **If** `parsed.idl` is a string:
      - Calls `path.resolve(ownerDir, parsed.idl)` (as `resolved`).
      - If `fs.existsSync(resolved)`, calls `paths.add(resolved)`.
    **On failure:** handles it with ``.
- Calls `path.join(ownerDir, "target", "idl")` (as `targetIdl`).
- **If** `fs.existsSync(targetIdl)`:
  - **For const entry of fs.readdirSync(targetIdl).sort():**
    - If `entry.endsWith(".json")`, calls `paths.add(path.join(targetIdl, entry))`.
- Calls `path.join(ownerDir, "idl.json")` (as `rootIdl`).
- If `fs.existsSync(rootIdl)`, calls `paths.add(rootIdl)`.
- Returns `[...paths]`.

*Source: [stamps.ts:224–247](../../../../../packages/vibestack/src/targets/stamps.ts#L224-L247)*

### `rustSettingsFiles(ownerDir, tests)`

*Takes `ownerDir: string`, `tests: boolean`; returns `string[]`.*

- Computes `rustup` as `process.env.RUSTUP_HOME || path.join(os.homedir(), ".rustup")`.
- Computes `cargo` as `process.env.CARGO_HOME || path.join(os.homedir(), ".cargo")`.
- Calls `path.join(rustup, "update-hashes")` (as `hashes`).
- Computes `files` as `[path.join(rustup, "settings.toml"), path.join(cargo, "config.toml"), path.join(car…`.
- **If** `tests`:
  - Calls `files.push(path.join(ownerDir, ".config", "nextest.toml"), path.join(ownerDir, "gen", "…`.
  - If `process.env.NEXTEST_USER_CONFIG_FILE`, calls `files.push(path.resolve(ownerDir, process.env.NEXTEST_USER_CONFIG_FILE))`.
- **If** `fs.existsSync(hashes)`:
  - **For const name of fs.readdirSync(hashes).sort():**
    - Calls `files.push(path.join(hashes, name))`.
- **For let dir = path.resolve(ownerD…; ; dir = path.dirname(dir):**
  - **For const name of ["rust-toolchain.toml", "rust-toolchain", ".cargo…:**
    - Calls `files.push(path.join(dir, name))`.
  - If `path.dirname(dir)` is `dir`, reads `break;`.
- Returns the result of `files.filter((f) => fs.existsSync(f))`.

*Source: [stamps.ts:249–264](../../../../../packages/vibestack/src/targets/stamps.ts#L249-L264)*

### `collectTargetFastStamps(lang, ownerDir, root, clock?)`

*Takes `lang: TargetLang`, `ownerDir: string`, `root: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

- Returns `[]` if `!fs.existsSync(ownerDir)`.
- Calls `os.homedir()` (as `home`).
- Computes `genPrefix` as ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- **Branches on `lang`:**
  **When `"rust"`:**
    - Computes `extraDirs` as `[path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(h…`.
    - Computes `links` as `[]`.
    - Calls `walkMatchingFiles(ownerDir, RUST_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES.ha…` (as `walked`).
    - Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir, true)])].sort((a, b) => a.locale…` (as `files`).
    - Returns the result of `stampPaths(root, files, clock, [genPrefix], RUST_BINS.map((name) => ({ name, path: loca…`.
  **When `"python"`:**
    - Calls `path.join(ownerDir, ".venv", process.platform === "win32" ? "Scripts" : "bin")` (as `venvBin`).
    - Computes `extraDirs` as `[venvBin, path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin"…`.
    - Calls `[ ...inheritedPytestFiles(root, ownerDir), ...PYTHON_ROOT_FILES.map((n) => path.join(ow…` (as `rootFiles`).
    - Computes `links` as `[]`.
    - Calls `walkMatchingFiles(ownerDir, PYTHON_SKIP, isPythonInput, true, links)` (as `walked`).
    - Calls `[...new Set([...rootFiles, ...walked])].sort((a, b) => a.localeCompare(b))` (as `unique`).
    - Returns the result of `stampPaths(root, unique, clock, [genPrefix], PYTHON_BINS.map((name) => ({ name, path: l…`.
  **When `"solidity"`:**
    - Computes `extraDirs` as `[ path.join(home, ".foundry", "bin"), path.join(process.env.CARGO_HOME || path.join…`.
    - Computes `solGenPrefixes` as `[ genPrefix, `${path.resolve(ownerDir, "src", "gen")}${path.sep}`, `${path.resolve(…`.
    - Calls `walkMatchingFiles(ownerDir, SOLIDITY_SKIP, (n) => n.endsWith(".sol") || n === "foundry.…` (as `files`).
    - Returns the result of `stampPaths(root, files, clock, solGenPrefixes, SOLIDITY_BINS.map((name) => ({ name, pat…`.
  **When `"solana"`:**
    - Computes `extraDirs` as `[ path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(…`.
    - Calls `walkMatchingFiles( ownerDir, SOLANA_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES…` (as `walked`).
    - Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir), ...solanaIdlPaths(ownerDir)])].…` (as `files`).
    - Returns the result of `stampPaths(root, files, clock, [genPrefix], SOLANA_BINS.map((name) => ({ name, path: lo…`.
  **When `"swift"`:**
    - Calls `walkMatchingFiles(ownerDir, SWIFT_SKIP, (n) => n.endsWith(".swift") || n === "Package.s…` (as `files`).
    - Returns the result of `stampPaths(root, files, clock, [genPrefix], SWIFT_BINS.map((name) => ({ name, path: loc…`.
  **When `"kotlin"`:**
    - Calls `walkMatchingFiles(ownerDir, KOTLIN_SKIP, (n) => n.endsWith(".kt") || n.endsWith(".kts")…` (as `files`).
    - Returns the result of `stampPaths(root, files, clock, [genPrefix], KOTLIN_BINS.map((name) => ({ name, path: lo…`.
  **When `"vibelang"`:**
  **When `"ts"`:**
  **When `"specs-only"`:**
    - Returns `[]`.

*Source: [stamps.ts:266–338](../../../../../packages/vibestack/src/targets/stamps.ts#L266-L338)*
