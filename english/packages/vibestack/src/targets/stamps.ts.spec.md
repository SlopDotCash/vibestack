# stamps.ts

*Source: [packages/vibestack/src/targets/stamps.ts](../../../../../packages/vibestack/src/targets/stamps.ts) · TypeScript · rev `92d5563ded5b`*

## Behavior

### `sameEntries(a, b)`

*Takes `a` (`readonly [string, string][]`) and `b` (`readonly [string, string][]`); returns `boolean`.*

- Returns false if the a's length is not the b's length.
- For let i = 0; i < a.length; i++:
  - Returns false if `a[i][0]` is not `b[i][0]` or `a[i][1]` is not `b[i][1]`.
- Returns true.

*Source: [stamps.ts:9–13](../../../../../packages/vibestack/src/targets/stamps.ts#L9-L13)*

### `POLYGLOT_TARGET_MANIFESTS`

*Returns `Readonly<Partial<Record<TargetLang, readonly string[]>>>`.*

Sets the polyglot target manifests (`POLYGLOT_TARGET_MANIFESTS`) to `{ rust: ["Cargo.toml"], python: ["pyproject.toml"], solidity: ["foundry.toml", "rem…`.

*Source: [stamps.ts:15–22](../../../../../packages/vibestack/src/targets/stamps.ts#L15-L22)*

### `isPythonInput(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether `/\.(?:pyi?|html?|[cm]?js|css|jinja2?|j2)$/i.test(name)` or `PYTEST_CONFIG_FILES.has(name) |…`.

*Source: [stamps.ts:68–71](../../../../../packages/vibestack/src/targets/stamps.ts#L68-L71)*

### `inheritedPytestFiles(root, ownerDir)`

*Takes `root` (`string`) and `ownerDir` (`string`); returns `string[]`.*

- Calls `path.resolve(root)`.
- Sets the inherited to an empty list.
- For let current = path.resolve(ow…; current !== project && curren…; :
  - Updates the current to `path.dirname(current)`.
  - Walks through each name in the inherited pytest files (`INHERITED_PYTEST_FILES`):
    - Calls `path.join(current, name)`.
    - If `fs.statSync(file, { throwIfNoEntry: false })?.isFile()`, appends the file to the inherited.
- Returns the inherited.

*Source: [stamps.ts:75–86](../../../../../packages/vibestack/src/targets/stamps.ts#L75-L86)*

### `pageEnvironment()`

*Returns `string`.*

Sets the keys to `["VIBESTACK_EXPLORE_DEV", ...Object.keys(process.env).filter((key) => key.startsWit…`, then delegates to `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:104–107](../../../../../packages/vibestack/src/targets/stamps.ts#L104-L107)*

### `targetEnvironment(lang, tests?)`

*Takes `lang` (`TargetLang`) and optional `tests` (`boolean`); returns `string`.*

Sets the keys to whether the language is "rust" or the language is `"solana" ? [...RUST_ENV, ...Object.keys(process.env).fi…`, if the tests exists, appends "VIBESTACK_NIGHTLY" to the keys, and delegates to `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:109–120](../../../../../packages/vibestack/src/targets/stamps.ts#L109-L120)*

### `RUST_BINS`

*Returns `readonly ["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "cargo-deny", "cargo-kani", "verus"]`.*

Sets the rust bins (`RUST_BINS`) to `["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "carg…`.

*Source: [stamps.ts:122](../../../../../packages/vibestack/src/targets/stamps.ts#L122)*

### `PYTHON_BINS`

*Returns `readonly ["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytest", "semgrep", "crosshair", "pip-audit"]`.*

Sets the python bins (`PYTHON_BINS`) to `["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytes…`.

*Source: [stamps.ts:123](../../../../../packages/vibestack/src/targets/stamps.ts#L123)*

### `isExecutableFile(candidate)`

*Takes `candidate` (`string`); returns `boolean`.*

- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [stamps.ts:129–136](../../../../../packages/vibestack/src/targets/stamps.ts#L129-L136)*

### `locateExecutable(name, extraDirs?, preferExtra?)`

*Takes `name` (`string`), optional `extraDirs` (`readonly string[]`), and optional `preferExtra` (`boolean`); returns `string | undefined`.*

Sets the candidates to `[`${name}.exe`, name]` when the process' platform is "win32", otherwise `[name]`, sets the from extra to `() => { for (const dir of extraDirs) { for (const file of candidates) { const full …`, and returns `preferExtra ? (fromExtra() ?? onPath(name)) : (onPath(name) ?? fromExtra())`.

*Source: [stamps.ts:138–150](../../../../../packages/vibestack/src/targets/stamps.ts#L138-L150)*

### `walkMatchingFiles(rootDir, skipDirs, matchFile, skipHiddenDirs?, links?)`

*Takes `rootDir` (`string`), `skipDirs` (`ReadonlySet<string>`), `matchFile` (`(name: string) => boolean`), optional `skipHiddenDirs` (`boolean`), and optional `links` (`string[]`); returns `string[]`.*

Sets the collected to an empty list, sets the visit to `(dir: string) => { let items: fs.Dirent[]; try { items = fs.readdirSync(dir, { with…`, calls `visit(rootDir)`, and returns the collected.

*Source: [stamps.ts:152–181](../../../../../packages/vibestack/src/targets/stamps.ts#L152-L181)*

### `stampPaths(root, files, clock?, genPrefixes?, bins?, links?)`

*Takes `root` (`string`), `files` (`readonly string[]`), optional `clock` (`{ maxCtimeMs: number }`), optional `genPrefixes` (`readonly string[]`), optional `bins` (`readonly { readonly name: string; readonly path: string | u…`), and optional `links` (`readonly string[]`); returns `[string, string][]`.*

- Sets the out to an empty list.
- Walks through each file in `links ?? []`:
  - Calls `fs.lstatSync(file, { bigint: true, throwIfNoEntry: false })`.
  - If the stat exists, appends `[`link:${path.relative(root, file).replaceAll(path.sep, "/"…` to the out.
- Walks through each file in the files:
  - Tries the following:
    - Calls `fs.statSync(file, { bigint: true })`.
    - Sets the resolved to `path.resolve(file)` when the clock exists and `genPrefixes?.length`, otherwise nothing (`undefined`).
    - When the clock exists and `!genPrefixes?.length` or `!genPrefixes.some((prefix) => resolved!.startsWith(prefix))`:
      - Parses `stat.ctimeNs / 1_000_000n` as a number.
      - If the ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = ctimeMs`.
    - Appends `[path.relative(root, file).replaceAll(path.sep, "/"), forma…` to the out.
    On failure:
      - Skips to the next iteration.
- When the bins exists:
  - For each `{ name, path: binPath }` in `bins`:
    - When the bin path exists:
      - Tries the following:
        - Calls `fs.statSync(binPath, { bigint: true })`.
        - If the clock exists, updates `clock.maxCtimeMs = Math.max(clock.maxCtimeMs, Number(stat.ctimeNs) / 1e6)`.
        - Appends `[`bin:${name}`, formatStamp(stat)]` to the out.
        On failure:
          - Skips to the next iteration.
- Returns the out.

*Source: [stamps.ts:183–222](../../../../../packages/vibestack/src/targets/stamps.ts#L183-L222)*

### `solanaIdlPaths(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Sets the paths to whether `new Set<string>()`.
- Calls `path.join(ownerDir, "codama.json")`.
- When `fs.existsSync(codamaPath)`:
  - Tries the following:
    - Calls `JSON.parse(fs.readFileSync(codamaPath, "utf8"))`.
    - When the parsed's idl is a string:
      - Calls `path.resolve(ownerDir, parsed.idl)`.
      - If `fs.existsSync(resolved)`, adds the resolved to the paths.
    On failure: handles it with ``.
- Calls `path.join(ownerDir, "target", "idl")`.
- When `fs.existsSync(targetIdl)`:
  - Walks through each entry in `fs.readdirSync(targetIdl).sort()`:
    - If the entry ends with ".json", calls `paths.add(path.join(targetIdl, entry))`.
- Calls `path.join(ownerDir, "idl.json")`.
- If `fs.existsSync(rootIdl)`, adds the root idl to the paths.
- Returns `[...paths]`.

*Source: [stamps.ts:224–247](../../../../../packages/vibestack/src/targets/stamps.ts#L224-L247)*

### `rustSettingsFiles(ownerDir, tests?)`

*Takes `ownerDir` (`string`) and optional `tests` (`boolean`); returns `string[]`.*

- Sets the rustup to whether `process.env.RUSTUP_HOME` or `path.join(os.homedir(), ".rustup")`.
- Sets the cargo to whether `process.env.CARGO_HOME` or `path.join(os.homedir(), ".cargo")`.
- Calls `path.join(rustup, "update-hashes")`.
- Sets the files to `[path.join(rustup, "settings.toml"), path.join(cargo, "config.toml"), path.join(car…`.
- When the tests exists:
  - Appends `path.join(ownerDir, ".config", "nextest.toml")` to the files.
  - If `process.env.NEXTEST_USER_CONFIG_FILE`, appends `path.resolve(ownerDir, process.env.NEXTEST_USER_CONFIG_FILE)` to the files.
- When `fs.existsSync(hashes)`:
  - Walks through each name in `fs.readdirSync(hashes).sort()`:
    - Appends `path.join(hashes, name)` to the files.
- For let dir = path.resolve(ownerD…; ; dir = path.dirname(dir):
  - Walks through each name in `["rust-toolchain.toml", "rust-toolchain", ".cargo/config.to…`:
    - Appends `path.join(dir, name)` to the files.
  - If `path.dirname(dir)` is the directory, exits the loop.
- Delegates to `files.filter((f) => fs.existsSync(f))`.

*Source: [stamps.ts:249–264](../../../../../packages/vibestack/src/targets/stamps.ts#L249-L264)*

### `collectTargetFastStamps(lang, ownerDir, root, clock?)`

*Takes `lang` (`TargetLang`), `ownerDir` (`string`), `root` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

- Returns an empty list if `!fs.existsSync(ownerDir)`.
- Calls `os.homedir()`.
- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Branches on the language:
  When `"rust"`:
    - Sets the extra dirs to whether `[path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(h…`.
    - Sets the links to an empty list.
    - Calls `walkMatchingFiles(ownerDir, RUST_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES.ha…`.
    - Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir, true)])].sort((a, b) => a.locale…`.
    - Delegates to `stampPaths(root, files, clock, [genPrefix], RUST_BINS.map((name) => ({ name, path: loca…`.
  When `"python"`:
    - Calls `path.join(ownerDir, ".venv", process.platform === "win32" ? "Scripts" : "bin")`.
    - Sets the extra dirs to whether `[venvBin, path.join(root, ".venv", process.platform` is `"win32" ? "Scripts" : "bin"…`.
    - Calls `[ ...inheritedPytestFiles(root, ownerDir), ...PYTHON_ROOT_FILES.map((n) => path.join(ow…`.
    - Sets the links to an empty list.
    - Calls `walkMatchingFiles(ownerDir, PYTHON_SKIP, isPythonInput, true, links)`.
    - Calls `[...new Set([...rootFiles, ...walked])].sort((a, b) => a.localeCompare(b))`.
    - Delegates to `stampPaths(root, unique, clock, [genPrefix], PYTHON_BINS.map((name) => ({ name, path: l…`.
  When `"solidity"`:
    - Sets the extra dirs to whether `[ path.join(home, ".foundry", "bin"), path.join(process.env.CARGO_HOME || path.join…`.
    - Sets the sol gen prefixes to `[ genPrefix, `${path.resolve(ownerDir, "src", "gen")}${path.sep}`, `${path.resolve(…`.
    - Calls `walkMatchingFiles(ownerDir, SOLIDITY_SKIP, (n) => n.endsWith(".sol") || n === "foundry.…`.
    - Delegates to `stampPaths(root, files, clock, solGenPrefixes, SOLIDITY_BINS.map((name) => ({ name, pat…`.
  When `"solana"`:
    - Sets the extra dirs to whether `[ path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(…`.
    - Calls `walkMatchingFiles( ownerDir, SOLANA_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES…`.
    - Calls `[...new Set([...walked, ...rustSettingsFiles(ownerDir), ...solanaIdlPaths(ownerDir)])].…`.
    - Delegates to `stampPaths(root, files, clock, [genPrefix], SOLANA_BINS.map((name) => ({ name, path: lo…`.
  When `"swift"`:
    - Calls `walkMatchingFiles(ownerDir, SWIFT_SKIP, (n) => n.endsWith(".swift") || n === "Package.s…`.
    - Delegates to `stampPaths(root, files, clock, [genPrefix], SWIFT_BINS.map((name) => ({ name, path: loc…`.
  When `"kotlin"`:
    - Calls `walkMatchingFiles(ownerDir, KOTLIN_SKIP, (n) => n.endsWith(".kt") || n.endsWith(".kts")…`.
    - Delegates to `stampPaths(root, files, clock, [genPrefix], KOTLIN_BINS.map((name) => ({ name, path: lo…`.
  When `"vibelang"`:
  When `"ts"`:
  When `"specs-only"`:
    - Returns an empty list.

*Source: [stamps.ts:266–338](../../../../../packages/vibestack/src/targets/stamps.ts#L266-L338)*
