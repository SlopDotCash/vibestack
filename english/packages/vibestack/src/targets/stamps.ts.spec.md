# stamps.ts

*Source: [packages/vibestack/src/targets/stamps.ts](../../../../../packages/vibestack/src/targets/stamps.ts) · TypeScript · rev `92d5563ded5b`*

## Overview

```mermaid
flowchart LR
    collectTargetFastStamps["collectTargetFastStamps"]
    walkMatchingFiles["walkMatchingFiles"]
    rustSettingsFiles["rustSettingsFiles"]
    RUST_BINS["RUST_BINS"]
    stampPaths["stampPaths"]
    inheritedPytestFiles["inheritedPytestFiles"]
    isPythonInput["isPythonInput"]
    PYTHON_BINS["PYTHON_BINS"]
    solanaIdlPaths["solanaIdlPaths"]
    collectTargetFastStamps --> walkMatchingFiles
    collectTargetFastStamps --> rustSettingsFiles
    collectTargetFastStamps --> RUST_BINS
    collectTargetFastStamps --> stampPaths
    collectTargetFastStamps --> inheritedPytestFiles
    collectTargetFastStamps --> isPythonInput
    collectTargetFastStamps --> PYTHON_BINS
    collectTargetFastStamps --> solanaIdlPaths
```

## Behavior

### `sameEntries(a, b)`

*Takes `a` (list of `[string, string]`) and `b` (list of `[string, string]`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["sameEntries"])
    s2{"the a's length is not the b's length?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4["For let i = 0; i a.length; i++"]
    s2 --> s4
    s5(["Return true"])
    s4 --> s5
```

- Returns false if the a's length is not the b's length.
- For let i = 0; i < a.length; i++:
  - Returns false if `a[i][0]` is not `b[i][0]` or `a[i][1]` is not `b[i][1]`.
- Returns true.

*Source: [stamps.ts:9–13](../../../../../packages/vibestack/src/targets/stamps.ts#L9-L13)*

### `POLYGLOT_TARGET_MANIFESTS`

| Key | Value |
| :--- | :--- |
| `rust` | ["Cargo.toml"] |
| `python` | ["pyproject.toml"] |
| `solidity` | ["foundry.toml", "remappings.txt"] |
| `solana` | ["Anchor.toml", "Cargo.toml", "codama.json"] |
| `swift` | ["Package.swift"] |
| `kotlin` | ["build.gradle.kts", "build.gradle", "settings.gradle.kts", "settin… |

*Source: [stamps.ts:15–22](../../../../../packages/vibestack/src/targets/stamps.ts#L15-L22)*

### `isPythonInput(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether `/\.(?:pyi?|html?|[cm]?js|css|jinja2?|j2)$/i.test(name)` or `PYTEST_CONFIG_FILES.has(name) |…`.

*Source: [stamps.ts:68–71](../../../../../packages/vibestack/src/targets/stamps.ts#L68-L71)*

### `inheritedPytestFiles(root, ownerDir)`

*Takes `root` (text) and `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["inheritedPytestFiles"])
    s2["Resolves path from root"]
    s1 --> s2
    s3["Set inherited"]
    s2 --> s3
    s4["For let current = path.resolve(ow…; current !…"]
    s3 --> s4
    s5(["Return inherited"])
    s4 --> s5
```

- Resolves path from `root`.
- Sets the inherited to an empty list.
- For let current = path.resolve(ow…; current !== project && curren…; :
  - Updates the current to `path.dirname(current)`.
  - Walks through each name in the inherited pytest files (`INHERITED_PYTEST_FILES`):
    - Builds a temporary path alongside the destination.
    - If `fs.statSync(file, { throwIfNoEntry: false })?.isFile()`, appends the file to the inherited.
- Returns the inherited.

*Source: [stamps.ts:75–86](../../../../../packages/vibestack/src/targets/stamps.ts#L75-L86)*

### `pageEnvironment()`

*Returns text.*

Sets the keys to `["VIBESTACK_EXPLORE_DEV", ...Object.keys(process.env).filter((key) => key.startsWit…`, then delegates to `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:104–107](../../../../../packages/vibestack/src/targets/stamps.ts#L104-L107)*

### `targetEnvironment(lang, tests?)`

*Takes `lang` (`TargetLang`) and optional `tests` (yes/no flag); returns text.*

Sets the keys to whether the language is "rust" or the language is `"solana" ? [...RUST_ENV, ...Object.keys(process.env).fi…`, if the tests exists, appends "VIBESTACK_NIGHTLY" to the keys, and delegates to `createHash("sha256").update(JSON.stringify(keys.map((key) => [key, process.env[key]])))…`.

*Source: [stamps.ts:109–120](../../../../../packages/vibestack/src/targets/stamps.ts#L109-L120)*

### `RUST_BINS`

*Returns `["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "cargo-deny", "cargo-kani", "verus"]`.*

Sets the rust bins (`RUST_BINS`) to `["rustc", "cargo", "cargo-clippy", "rustfmt", "cargo-nextest", "cargo-audit", "carg…`.

*Source: [stamps.ts:122](../../../../../packages/vibestack/src/targets/stamps.ts#L122)*

### `PYTHON_BINS`

*Returns `["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytest", "semgrep", "crosshair", "pip-audit"]`.*

Sets the python bins (`PYTHON_BINS`) to `["python", "python3", "uv", "ruff", "pyright", "basedpyright", "ty", "mypy", "pytes…`.

*Source: [stamps.ts:123](../../../../../packages/vibestack/src/targets/stamps.ts#L123)*

### `isExecutableFile(candidate)`

*Takes `candidate` (text); returns yes/no flag.*

- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [stamps.ts:129–136](../../../../../packages/vibestack/src/targets/stamps.ts#L129-L136)*

### `locateExecutable(name, extraDirs?, preferExtra?)`

*Takes `name` (text), optional `extraDirs` (list of text), and optional `preferExtra` (yes/no flag); returns optional text.*

```mermaid
flowchart TD
    s1(["locateExecutable"])
    s2["Set candidates"]
    s1 --> s2
    s3["Set fromExtra()"]
    s2 --> s3
    s4(["Return preferExtra ? (fromExtra() ?? onPat…"])
    s3 --> s4
```

- Sets the candidates to `[`${name}.exe`, name]` when the process' platform is "win32", otherwise `[name]`.
- Helper **`fromExtra()`:**
  - Walks through each directory in the extra dirs:
    - Walks through each file in the candidates:
      - Builds a temporary path alongside the destination.
      - Returns the full if the full is executable file.
  - Returns nothing (`undefined`).
- Returns `preferExtra ? (fromExtra() ?? onPath(name)) : (onPath(name) ?? fromExtra())`.

*Source: [stamps.ts:138–150](../../../../../packages/vibestack/src/targets/stamps.ts#L138-L150)*

### `walkMatchingFiles(rootDir, skipDirs, matchFile, skipHiddenDirs?, links?)`

*Takes `rootDir` (text), `skipDirs` (set of text), `matchFile` (function returning yes/no flag), optional `skipHiddenDirs` (yes/no flag), and optional `links` (list of text); returns list of text.*

```mermaid
flowchart TD
    s1(["walkMatchingFiles"])
    s2["Set collected"]
    s1 --> s2
    s3["Set visit(dir)"]
    s2 --> s3
    s4["visit(rootDir)"]
    s3 --> s4
    s5(["Return collected"])
    s4 --> s5
```

- Sets the collected to an empty list.
- Helper **`visit(dir)`:**
  - Sets the items to nothing (`undefined`).
  - Tries to updates the items to `fs.readdirSync(dir, { withFileTypes: true })`; if that fails, returns.
  - Sorts `items`.
  - Walks through each item in the items:
    - When `item.isDirectory()`:
      - If `!(skipDirs.has(item.name) || (skipHiddenDirs && item.name.startsWith(".")))`, calls `visit(path.join(dir, item.name))`.
    - Otherwise:
      - When `item.isFile()` and `matchFile(item.name)`:
        - Appends `path.join(dir, item.name)` to the collected.
      - Otherwise:
        - If `item.isSymbolicLink()` and the links exists and the skip dirs does not contain its name and `!(skipHiddenDirs && item.name.startsWith(".") && !matchFile(item.name))`, appends `path.join(dir, item.name)` to the links.
- Calls `visit(rootDir)`.
- Returns the collected.

*Source: [stamps.ts:152–181](../../../../../packages/vibestack/src/targets/stamps.ts#L152-L181)*

### `stampPaths(root, files, clock?, genPrefixes?, bins?, links?)`

*Takes `root` (text), `files` (list of text), optional `clock` (`{ maxCtimeMs: number }`), optional `genPrefixes` (list of text), optional `bins` (`{ readonly name: string; readonly path: string | u…`), and optional `links` (list of text); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["stampPaths"])
    s2["Set out"]
    s1 --> s2
    s3["For each file in links ?? []"]
    s2 --> s3
    s4["For each file in files"]
    s3 --> s4
    s5{"the bins exists?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return out"])
    s5 --> s7
```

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
  - Walks through each item in the bins:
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

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["solanaIdlPaths"])
    s2["Set paths"]
    s1 --> s2
    s3["Builds path from ownerDir / codama.json"]
    s2 --> s3
    s4{"fs.existsSync(codamaPath)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["Builds path from ownerDir / target / idl"]
    s4 --> s6
    s7{"fs.existsSync(targetIdl)?"}
    s6 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9["Builds path from ownerDir / idl.json"]
    s7 --> s9
    s10{"fs.existsSync(rootIdl)?"}
    s9 --> s10
    s11["paths.add(rootIdl)"]
    s10 -- "Yes" --> s11
    s12(["Return [...paths]"])
    s10 --> s12
```

- Sets the paths to `new Set<string>()`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(codamaPath)`:
  - Tries the following:
    - Parses `fs.readFileSync(codamaPath, "utf8")` as JSON.
    - When the parsed's idl is a string:
      - Resolves path from `ownerDir` / `parsed.idl`.
      - If `fs.existsSync(resolved)`, adds the resolved to the paths.
    On failure: handles it with ``.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(targetIdl)`:
  - Walks through each entry in `fs.readdirSync(targetIdl).sort()`:
    - If the entry ends with ".json", calls `paths.add(path.join(targetIdl, entry))`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(rootIdl)`, adds the root idl to the paths.
- Returns `[...paths]`.

*Source: [stamps.ts:224–247](../../../../../packages/vibestack/src/targets/stamps.ts#L224-L247)*

### `rustSettingsFiles(ownerDir, tests?)`

*Takes `ownerDir` (text) and optional `tests` (yes/no flag); returns list of text.*

```mermaid
flowchart TD
    s1(["rustSettingsFiles"])
    s2["Set rustup"]
    s1 --> s2
    s3["Set cargo"]
    s2 --> s3
    s4["Builds path from rustup / update-hashes"]
    s3 --> s4
    s5["Set files"]
    s4 --> s5
    s6{"the tests exists?"}
    s5 --> s6
    s7["Appends path.join(ownerDir, .config, nextes…"]
    s6 -- "Yes" --> s7
    s8{"fs.existsSync(hashes)?"}
    s6 --> s8
    s9["Handle branch"]
    s8 -- "Yes" --> s9
    s10["For let dir = path.resolve(ownerD…; ; dir = p…"]
    s8 --> s10
    s11["Filters files ((f) = fs.existsSync(f))"]
    s10 --> s11
```

- Sets the rustup to whether `process.env.RUSTUP_HOME` or `path.join(os.homedir(), ".rustup")`.
- Sets the cargo to whether `process.env.CARGO_HOME` or `path.join(os.homedir(), ".cargo")`.
- Builds a temporary path alongside the destination.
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
- Filters the files to items where `fs.existsSync(f)`.

*Source: [stamps.ts:249–264](../../../../../packages/vibestack/src/targets/stamps.ts#L249-L264)*

### `collectTargetFastStamps(lang, ownerDir, root, clock?)`

*Takes `lang` (`TargetLang`), `ownerDir` (text), `root` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

- Returns an empty list if `!fs.existsSync(ownerDir)`.
- Calls `os.homedir()`.
- Sets the gen prefix to ``${path.resolve(ownerDir, "gen")}${path.sep}``.
- Branches on the language:
  When `"rust"`:
    - Sets the extra dirs to `[path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(h…`.
    - Sets the links to an empty list.
    - Calls `walkMatchingFiles(ownerDir, RUST_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES.ha…`.
    - Sorts `[...new Set([...walked, ...rustSettingsFiles(ownerDir, true)])]`.
    - Delegates to `stampPaths(root, files, clock, [genPrefix], RUST_BINS.map((name) => ({ name, path: loca…`.
  When `"python"`:
    - Builds a temporary path alongside the destination.
    - Sets the extra dirs to `[venvBin, path.join(root, ".venv", process.platform === "win32" ? "Scripts" : "bin"…`.
    - Filters `[
        ...inheritedPytestFiles(root, ownerDir),
        ...PYTHON_ROOT_FILES.map((n) => path.join(ownerDir, n)),
        path.join(ownerDir, ".venv", "pyvenv.cfg"),
        path.join(root, ".venv", "pyvenv.cfg"),
      ]` to items where `fs.existsSync(f)`.
    - Sets the links to an empty list.
    - Calls `walkMatchingFiles(ownerDir, PYTHON_SKIP, isPythonInput, true, links)`.
    - Sorts `[...new Set([...rootFiles, ...walked])]`.
    - Delegates to `stampPaths(root, unique, clock, [genPrefix], PYTHON_BINS.map((name) => ({ name, path: l…`.
  When `"solidity"`:
    - Sets the extra dirs to `[ path.join(home, ".foundry", "bin"), path.join(process.env.CARGO_HOME || path.join…`.
    - Sets the sol gen prefixes to `[ genPrefix, `${path.resolve(ownerDir, "src", "gen")}${path.sep}`, `${path.resolve(…`.
    - Calls `walkMatchingFiles(ownerDir, SOLIDITY_SKIP, (n) => n.endsWith(".sol") || n === "foundry.…`.
    - Delegates to `stampPaths(root, files, clock, solGenPrefixes, SOLIDITY_BINS.map((name) => ({ name, pat…`.
  When `"solana"`:
    - Sets the extra dirs to `[ path.join(process.env.CARGO_HOME || path.join(home, ".cargo"), "bin"), path.join(…`.
    - Calls `walkMatchingFiles( ownerDir, SOLANA_SKIP, (n) => n.endsWith(".rs") || RUST_CONFIG_FILES…`.
    - Sorts `[...new Set([...walked, ...rustSettingsFiles(ownerDir), ...solanaIdlPaths(ownerDir)])]`.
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
