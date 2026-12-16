# python.ts

*Source: [packages/vibestack/src/targets/python.ts](../../../../../packages/vibestack/src/targets/python.ts) · TypeScript · rev `1d5b95dd567d`*

## Data Shapes & Contracts

### `PythonStageCache` *(Data Shape)* · [python.ts:42–46](../../../../../packages/vibestack/src/targets/python.ts#L42-L46)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required, read-only |
| **summary** | text | required, read-only |
| **detail** | text | required, read-only |

### `ResolvedPyTool` *(Data Shape)* · [python.ts:48–52](../../../../../packages/vibestack/src/targets/python.ts#L48-L52)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **exe** | text | required, read-only |
| **prefix** | list of text | required, read-only |
| **viaUv** | yes/no flag | required, read-only |

### `PythonFiles` *(Data Shape)* · [python.ts:58–61](../../../../../packages/vibestack/src/targets/python.ts#L58-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **files** | list of text | required |
| **cacheable** | yes/no flag | required |

### `PythonFingerprintScope` *(Data Shape)* · [python.ts:411–417](../../../../../packages/vibestack/src/targets/python.ts#L411-L417)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **types** | text | optional, read-only |
| **lint** | yes/no flag | optional, read-only |
| **format** | yes/no flag | optional, read-only |
| **semgrep** | yes/no flag | optional, read-only |
| **verify** | text | optional, read-only |

## Behavior

### `wireJson(value)`

*Takes `value`; returns text.*

Serializes `value` to JSON.

*Source: [python.ts:54–56](../../../../../packages/vibestack/src/targets/python.ts#L54-L56)*

### `walkPythonFiles(dir, relBase, out)`

*Takes `dir` (text), `relBase` (text), and `out` (`PythonFiles`).*

```mermaid
flowchart TD
    s1(["walkPythonFiles"])
    s2["Set entries"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Sorts entries"]
    s3 --> s4
    s5["For each item in entries"]
    s4 --> s5
```

- Sets the entries to nothing (`undefined`).
- Tries the following:
  - Updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`.
  On failure:
    - Updates `out.cacheable = false`.
    - Returns.
- Sorts `entries`.
- Walks through each item in the entries:
  - When `!(PY_IGNORE_SET.has(item.name))`:
    - Sets the direction to ``${relBase}/${item.name}`` when the direction base exists, otherwise its name.
    - When `item.isDirectory()`:
      - If its name does not start with ".", calls `walkPythonFiles(path.join(dir, item.name), rel, out)`.
    - Otherwise:
      - When `item.isSymbolicLink()`:
        - Calls `fs.statSync(path.join(dir, item.name), { throwIfNoEntry: false })`.
        - If its name is a python input or `target?.isDirectory()`, updates `out.cacheable = false`.
        - If its name is a python input and `target?.isFile()`, appends the direction to the out's files.
      - Otherwise:
        - If `item.isFile()` and its name is a python input, appends the direction to the out's files.

*Source: [python.ts:63–83](../../../../../packages/vibestack/src/targets/python.ts#L63-L83)*

### `collectOwnerFiles(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns `PythonFiles`.*

```mermaid
flowchart TD
    s1(["collectOwnerFiles"])
    s2["Set files"]
    s1 --> s2
    s3{"the root exists?"}
    s2 --> s3
    s4["Appends ...inheritedPytestFiles(root, owner…"]
    s3 -- "Yes" --> s4
    s5["For each name in [...PY_MANIFESTS, ...PY_LOCK…"]
    s3 --> s5
    s6["Set out"]
    s5 --> s6
    s7["walkPythonFiles(ownerDir, , out)"]
    s6 --> s7
    s8(["Return { files: [...new Set(files)].sort()…"])
    s7 --> s8
```

- Sets the files to an empty list.
- If the root exists, appends `...inheritedPytestFiles(root, ownerDir).map((file) => path.…` to the files.
- Walks through each name in `[...PY_MANIFESTS, ...PY_LOCKFILES, ...PY_CONFIG_FILES]`:
  - If `fs.existsSync(path.join(ownerDir, name))`, appends the name to the files.
- Sets the out to an object containing `files` and `throwIfNoEntry`.
- Calls `walkPythonFiles(ownerDir, "", out)`.
- Returns an object containing `files` and `cacheable`.

*Source: [python.ts:85–94](../../../../../packages/vibestack/src/targets/python.ts#L85-L94)*

### `isPythonTestFile(relPosixPath)`

*Takes `relPosixPath` (text); returns yes/no flag.*

Returns false if the direction posix path starts with "gen/" or the direction posix path is a python driver or explore file, then delegates to `/(?:^|\/)(?:test_[^/]+\.py|[^/]+_test\.py)$/.test(relPosixPath)`.

*Source: [python.ts:96–99](../../../../../packages/vibestack/src/targets/python.ts#L96-L99)*

### `isPythonDriverOrExploreFile(relPosixPath)`

*Takes `relPosixPath` (text); returns yes/no flag.*

Returns whether `/(?:^|\/)(?:tests?\/drivers\/|driver_[^/]+\.py$)/.test(relPosixPath)` or `/^tests?\/bombadi…`.

*Source: [python.ts:101–103](../../../../../packages/vibestack/src/targets/python.ts#L101-L103)*

### `computePythonFingerprint(ownerDir, kind, mode, knownFiles?)`

*Takes `ownerDir` (text), `kind` ("types", "tests", or "driver"), `mode` (text), and optional `knownFiles` (`PythonFiles`); returns optional text.*

```mermaid
flowchart TD
    s1(["computePythonFingerprint"])
    s2{"!fs.existsSync(ownerDir)?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4["Set inputs"]
    s2 --> s4
    s5{"the inputs' cacheable is missing?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Set files"]
    s5 --> s7
    s8{"the kind is driver?"}
    s7 --> s8
    s9["files = files.filter((rel) = !isPythonTestF…"]
    s8 -- "Yes" --> s9
    s10["Set parts"]
    s8 --> s10
    s11["For each rel in files"]
    s10 --> s11
    s12["digest(parts.join(\n))"]
    s11 --> s12
```

- Returns nothing (`undefined`) if `!fs.existsSync(ownerDir)`.
- Sets the inputs to the known files (falling back to `collectOwnerFiles(ownerDir)`).
- Returns nothing (`undefined`) if the inputs' cacheable is missing.
- Sets the files to the inputs' files.
- When the kind is "driver":
  - Updates the files to `files.filter((rel) => !isPythonTestFile(rel))`.
- Otherwise:
  - If the kind is "tests", updates the files to `files.filter((rel) => !isPythonDriverOrExploreFile(rel))`.
- Sets the parts to `[`python-inputs-v6:${kind}:${mode}`, targetEnvironment("python", kind === "tests")]`.
- Walks through each direction in the files:
  - Builds a temporary path alongside the destination.
  - Appends ``${rel}:${fileDigestIfExists(abs)}`` to the parts.
- Delegates to `digest(parts.join("\n"))`.

*Source: [python.ts:105–121](../../../../../packages/vibestack/src/targets/python.ts#L105-L121)*

### `collectPythonStamps(root, ownerDir, clock?)`

*Takes `root` (text), `ownerDir` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["collectPythonStamps"])
    s2["Set out"]
    s1 --> s2
    s3["For each rel in collectOwnerFiles(ownerDir, r…"]
    s2 --> s3
    s4(["Return out"])
    s3 --> s4
```

- Sets the out to an empty list.
- Walks through each direction in `collectOwnerFiles(ownerDir, root).files`:
  - Builds a temporary path alongside the destination.
  - Tries the following:
    - Calls `fs.statSync(abs, { bigint: true })`.
    - When the clock exists and the direction does not start with "gen/":
      - Parses `stat.ctimeNs / 1_000_000n` as a number.
      - If the ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = ctimeMs`.
    - Appends `[path.relative(root, abs).replaceAll(path.sep, "/"), format…` to the out.
    On failure:
      - Skips to the next iteration.
- Returns the out.

*Source: [python.ts:123–139](../../../../../packages/vibestack/src/targets/python.ts#L123-L139)*

### `executableInVenv(baseDir, tool)`

*Takes `baseDir` (text) and `tool` (text); returns optional text.*

- Sets the bin directory to "Scripts" when the process' platform is "win32", otherwise "bin".
- Builds a temporary path alongside the destination.
- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns the candidate.
  On failure:
    - Returns nothing (`undefined`).

*Source: [python.ts:141–150](../../../../../packages/vibestack/src/targets/python.ts#L141-L150)*

### `venvSitePackagesDir(venvDir)`

*Takes `venvDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["venvSitePackagesDir"])
    s2{"the process' platform is win32?"}
    s1 --> s2
    s3["Builds path from venvDir / Lib / site-packa…"]
    s2 -- "Yes" --> s3
    s4["Builds path from venvDir / lib"]
    s2 --> s4
    s5{"!fs.existsSync(libDir)?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
    s8(["Return undefined"])
    s7 --> s8
```

- When the process' platform is "win32":
  - Builds a temporary path alongside the destination.
  - Returns `fs.existsSync(winDir) ? winDir : undefined`.
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(libDir)`.
- Tries the following:
  - Walks through each item in `fs.readdirSync(libDir, { withFileTypes: true })`:
    - When `item.isDirectory()` and its name starts with "python":
      - Builds a temporary path alongside the destination.
      - Returns the sp if `fs.existsSync(sp)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [python.ts:152–170](../../../../../packages/vibestack/src/targets/python.ts#L152-L170)*

### `readVenvDistVersion(venvDir, pkgName)`

*Takes `venvDir` (text) and `pkgName` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readVenvDistVersion"])
    s2["venvSitePackagesDir(venvDir)"]
    s1 --> s2
    s3{"the sp is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["pkgName.toLowerCase().replaceAll(-, _)"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7(["Return undefined"])
    s6 --> s7
```

- Calls `venvSitePackagesDir(venvDir)`.
- Returns nothing (`undefined`) if the sp is missing.
- Calls `pkgName.toLowerCase().replaceAll("-", "_")`.
- Tries the following:
  - Walks through each item in `fs.readdirSync(sp)`:
    - When the item ends with ".dist-info":
      - Calls `item.toLowerCase()`.
      - When the lower starts with `${norm}-`:
        - Builds a temporary path alongside the destination.
        - When `fs.existsSync(meta)`:
          - Calls `/^Version:\s*(.+)$/m.exec(fs.readFileSync(meta, "utf8"))`.
          - Returns ``${pkgName} ${match[1]!.trim()}`` if the match exists.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [python.ts:172–190](../../../../../packages/vibestack/src/targets/python.ts#L172-L190)*

### `hasPytestXdist(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns yes/no flag.*

- Walks through each base in `[ownerDir, ...(root && path.resolve(root) !== path.resolve(…`:
  - Calls `venvSitePackagesDir(path.join(base, ".venv"))`.
  - Returns true if the sp exists and `fs.existsSync(path.join(sp, "xdist"))`.
- Returns false.

*Source: [python.ts:192–198](../../../../../packages/vibestack/src/targets/python.ts#L192-L198)*

### `discoverPythonPackages(ownerDir)`

*Takes `ownerDir` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["discoverPythonPackages"])
    s2["Set pkgs"]
    s1 --> s2
    s3{"fs.existsSync(path.join(ownerDir, src))?"}
    s2 --> s3
    s4["Appends src to pkgs"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
    s6(["Return pkgs"])
    s5 --> s6
```

- Sets the pkgs to an empty list.
- If `fs.existsSync(path.join(ownerDir, "src"))`, appends "src" to the pkgs.
- Tries the following:
  - Walks through each item in `fs.readdirSync(ownerDir, { withFileTypes: true }).sort((a, …`:
    - If `item.isFile()` and its name ends with ".py" and its name is not a python test file and its name is not "conftest.py", appends ``./${item.name}`` to the pkgs.
    - If `item.isDirectory()` or the py ignore set (`PY_IGNORE_SET`) already contains its name or its name starts with ".", if `!(item.name === "src" || item.name === "gen" || item.name === "tests" || item.name === "test" || item.name === "emulators" || item.name === "…)`, if `fs.existsSync(path.join(ownerDir, item.name, "__init__.py"))`, appends its name to the pkgs.
  On failure:
    - Returns the pkgs.
- Returns the pkgs.

*Source: [python.ts:200–216](../../../../../packages/vibestack/src/targets/python.ts#L200-L216)*

### `pyrightTomlConfig(text, checker)`

*Takes `text` (text) and `checker` ("pyright" or "basedpyright"); returns optional map from text to any value.*

Calls `parseToml(text)`, returns nothing (`undefined`) if the tool is not a record, sets the section to the entry for the checker in tool (falling back to the tool's pyright), and returns `isRecord(section) ? section : undefined`.

*Source: [python.ts:218–223](../../../../../packages/vibestack/src/targets/python.ts#L218-L223)*

### `omittedPythonInput(ownerDir, include, exclude)`

*Takes `ownerDir` (text), `include` (optional list of any value), and `exclude` (list of any value); returns optional text.*

- Sets the inputs to `{ files: [], cacheable: true }`.
- Walks through each directory in `["gen", "src", "tests", "test"]`:
  - Calls `walkPythonFiles(path.join(ownerDir, dir), dir, inputs)`.
- Helper **`matches(file, pattern)`:**
  - Returns false if the pattern is not a string.
  - Calls `path.posix.normalize(pattern.trim().replaceAll("\\", "/")).replace(/\/+$/, "")`.
  - Returns whether the glob is "." or `path.posix.matchesGlob(file, glob)` or `path.posix.matchesGlob(file, glob +…`.
- Finds the entry in the inputs' files where `/\.pyi?$/.test(file)` and `(exclude.some((glob) => m…`.

*Source: [python.ts:225–235](../../../../../packages/vibestack/src/targets/python.ts#L225-L235)*

### `readPyrightConfig(ownerDir, checker)`

*Takes `ownerDir` (text) and `checker` ("pyright" or "basedpyright"); returns optional `{ error?: string; interpreter?: string; }`.*

```mermaid
flowchart TD
    s1(["readPyrightConfig"])
    s2["Checks whether path.join(ownerDir, pyrightcon…"]
    s1 --> s2
    s3["Set file"]
    s2 --> s3
    s4["Builds path from ownerDir / file"]
    s3 --> s4
    s5{"!fs.existsSync(abs)?"}
    s4 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Checks whether `path.join(ownerDir, "pyrightconfig.json")` exists.
- Sets the file to "pyrightconfig.json" when the JSON exists, otherwise "pyproject.toml".
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(abs)`.
- Tries the following:
  - Reads file `abs`.
  - Sets the config to `JSON.parse(text) as Record<string, unknown>` when the JSON exists, otherwise `pyrightTomlConfig(text, checke…`.
  - Returns nothing (`undefined`) if the config is missing.
  - Sets the mode to the config's type checking mode.
  - Returns an object containing `error`, `checker`, and `file` if the mode is not "strict" and `!(checker === "basedpyright" && mode === "all")`.
  - Sets the include to the config's include when the config's include is an array, otherwise nothing (`undefined`).
  - Calls `[config.ignore, config.exclude].flatMap((value) => Array.isArray(value) ? value : [])`.
  - Returns an object containing `error`, `checker`, and `file` if `exclude.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen\/?$/.test(entry.trim().replaceAll("\\", "/")))`.
  - Calls `omittedPythonInput(ownerDir, include, exclude)`.
  - Returns an object containing `error`, `checker`, `file`, and `omitted` if the omitted exists.
  - Returns an empty object when `config.venv` or `config.venvPath` or `config.pythonPath` or `config.extends`, otherwise returns `{ interpreter: executableInVenv(ownerDir, "python") ?? executableInVenv(ownerDir, "python…`.
  If `error (error)` occurs:
    - Returns an object containing `error`, `checker`, and `file`.

*Source: [python.ts:237–262](../../../../../packages/vibestack/src/targets/python.ts#L237-L262)*

### `writeStrictPyrightConfig(root, ownerDir, dirs)`

*Takes `root` (text), `ownerDir` (text), and `dirs` (list of text); returns text.*

- Resolves path from `ownerDir`.
- Transforms each item of the dirs.
- Filters `[path.resolve(absOwner, "src"), absOwner]` to items where `fs.existsSync(p)`.
- Checks whether `path.join(absOwner, ".venv")` exists.
- Sets the config to an object containing `include` and `exclude`.
- Builds a temporary path alongside the destination.
- Calls `writeWhole(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`)`.
- Returns the config path.

*Source: [python.ts:264–280](../../../../../packages/vibestack/src/targets/python.ts#L264-L280)*

### `pyprojectMentions(ownerDir, tool)`

*Takes `ownerDir` (text) and `tool` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(pyproj)`.
- Tries to delegates to `new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(fs.readFileSync…`; if that fails, returns false.

*Source: [python.ts:282–290](../../../../../packages/vibestack/src/targets/python.ts#L282-L290)*

### `resolvePythonTool(tool, ownerDir, root?)`

*Takes `tool` (text), `ownerDir` (text), and optional `root` (text); returns optional `ResolvedPyTool`.*

```mermaid
flowchart TD
    s1(["resolvePythonTool"])
    s2["executableInVenv(ownerDir, tool)"]
    s1 --> s2
    s3{"the owner venv exists?"}
    s2 --> s3
    s4["Return { exe: ownerVenv, prefix: [], viaUv:…"]
    s3 -- "Yes" --> s4
    s5{"the root exists and path.resolve(root) is n…?"}
    s3 --> s5
    s6["executableInVenv(root, tool)"]
    s5 -- "Yes" --> s6
    s7["onPath(tool)"]
    s5 --> s7
    s8{"the on path bin exists?"}
    s7 --> s8
    s9["Return { exe: onPathBin, prefix: [], viaUv:…"]
    s8 -- "Yes" --> s9
    s10["onPath(uv)"]
    s8 --> s10
    s11{"the uv bin exists?"}
    s10 --> s11
    s12["Handle branch"]
    s11 -- "Yes" --> s12
    s13(["Return undefined"])
    s11 --> s13
```

- Calls `executableInVenv(ownerDir, tool)`.
- Returns `{ exe: ownerVenv, prefix: [], viaUv: false }` if the owner venv exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, tool)`.
  - Returns `{ exe: rootVenv, prefix: [], viaUv: false }` if the root venv exists.
- Calls `onPath(tool)`.
- Returns `{ exe: onPathBin, prefix: [], viaUv: false }` if the on path bin exists.
- Calls `onPath("uv")`.
- When the uv bin exists:
  - Returns an object containing `exe`, `prefix`, and `viaUv` if `fs.existsSync(path.join(ownerDir, ".venv"))`.
  - Returns an object containing `exe`, `prefix`, and `viaUv` if `fs.existsSync(path.join(ownerDir, "uv.lock"))` or `pyprojectMentions(ownerDir, tool)`.
- Returns nothing (`undefined`).

*Source: [python.ts:292–311](../../../../../packages/vibestack/src/targets/python.ts#L292-L311)*

### `resolvePythonInterpreter(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns optional `ResolvedPyTool`.*

```mermaid
flowchart TD
    s1(["resolvePythonInterpreter"])
    s2["Set direct"]
    s1 --> s2
    s3{"the direct exists?"}
    s2 --> s3
    s4["Return { exe: direct, prefix: [], viaUv: fa…"]
    s3 -- "Yes" --> s4
    s5{"the root exists and path.resolve(root) is n…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set on path py"]
    s5 --> s7
    s8{"the on path py exists?"}
    s7 --> s8
    s9["Return { exe: onPathPy, prefix: [], viaUv: …"]
    s8 -- "Yes" --> s9
    s10["onPath(uv)"]
    s8 --> s10
    s11{"the uv bin exists and fs.existsSync(path.jo…?"}
    s10 --> s11
    s12["Return { exe: uvBin, prefix: [run, --no-syn…"]
    s11 -- "Yes" --> s12
    s13(["Return undefined"])
    s11 --> s13
```

- Sets the direct to `executableInVenv(ownerDir, "python3")` (falling back to `executableInVenv(ownerDir, "python")`).
- Returns `{ exe: direct, prefix: [], viaUv: false }` if the direct exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Sets the root py to `executableInVenv(root, "python3")` (falling back to `executableInVenv(root, "python")`).
  - Returns `{ exe: rootPy, prefix: [], viaUv: false }` if the root py exists.
- Sets the on path py to `onPath("python3")` (falling back to `onPath("python")`).
- Returns `{ exe: onPathPy, prefix: [], viaUv: false }` if the on path py exists.
- Calls `onPath("uv")`.
- Returns an object containing `exe`, `prefix`, and `viaUv` when the uv bin exists and `fs.existsSync(path.join(ownerDir, ".venv"))`, otherwise returns nothing (`undefined`).

*Source: [python.ts:313–327](../../../../../packages/vibestack/src/targets/python.ts#L313-L327)*

### `resolvePytestCommand(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns optional `ResolvedPyTool`.*

```mermaid
flowchart TD
    s1(["resolvePytestCommand"])
    s2["resolvePythonTool(pytest, ownerDir, root)"]
    s1 --> s2
    s3{"the direct exists?"}
    s2 --> s3
    s4["Return direct"]
    s3 -- "Yes" --> s4
    s5["Set venv py"]
    s3 --> s5
    s6{"the venv py exists?"}
    s5 --> s6
    s7["Return { exe: venvPy, prefix: [-m, pytest],…"]
    s6 -- "Yes" --> s7
    s8["onPath(python3)"]
    s6 --> s8
    s9{"the py3 exists?"}
    s8 --> s9
    s10["Return { exe: py3, prefix: [-m, pytest], vi…"]
    s9 -- "Yes" --> s10
    s11(["Return undefined"])
    s9 --> s11
```

- Calls `resolvePythonTool("pytest", ownerDir, root)`.
- Returns the direct if the direct exists.
- Sets the venv py to `executableInVenv(ownerDir, "python3")` (falling back to `executableInVenv(ownerDir, "python")`).
- Returns an object containing `exe`, `prefix`, and `viaUv` if the venv py exists.
- Calls `onPath("python3")`.
- Returns an object containing `exe`, `prefix`, and `viaUv` when the py3 exists, otherwise returns nothing (`undefined`).

*Source: [python.ts:329–337](../../../../../packages/vibestack/src/targets/python.ts#L329-L337)*

### `resolvePythonExecutable(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolvePythonExecutable"])
    s2["Set own"]
    s1 --> s2
    s3{"the own exists?"}
    s2 --> s3
    s4["Return own"]
    s3 -- "Yes" --> s4
    s5{"the root exists and path.resolve(root) is n…?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return onPath(python3) ?? onPath(python)"])
    s5 --> s7
```

- Sets the own to `executableInVenv(ownerDir, "python3")` (falling back to `executableInVenv(ownerDir, "python")`).
- Returns the own if the own exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Sets the parent to `executableInVenv(root, "python3")` (falling back to `executableInVenv(root, "python")`).
  - Returns the parent if the parent exists.
- Returns `onPath("python3")` (falling back to `onPath("python")`).

*Source: [python.ts:339–347](../../../../../packages/vibestack/src/targets/python.ts#L339-L347)*

### `buildPythonEnv(ownerDir, extra?, root?)`

*Takes `ownerDir` (text), optional `extra` (map from text to text), and optional `root` (text); returns `NodeJS.ProcessEnv`.*

- Sets the path parts to `[ownerDir]`.
- Builds a temporary path alongside the destination.
- If `fs.existsSync(srcDir)`, appends the source directory to the path parts.
- If `process.env.PYTHONPATH`, appends the process's environment pythonpath to the path parts.
- Sets the environment to an object containing `PYTHONPATH` and `PYTHONPYCACHEPREFIX`.
- Reads `delete env.PYTHONDONTWRITEBYTECODE`.
- Reads `delete env.PYTHONOPTIMIZE`.
- Returns the environment.

*Source: [python.ts:349–363](../../../../../packages/vibestack/src/targets/python.ts#L349-L363)*

### `runtimePycache()`

Delegates to `fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-python-"))`.

*Source: [python.ts:365–367](../../../../../packages/vibestack/src/targets/python.ts#L365-L367)*

### `probeResolvedVersion(tool, cwd, distPkg?)`

*Takes `tool` (optional `ResolvedPyTool`), `cwd` (text), and optional `distPkg` (`{ ownerDir: string; root?: string; name: string }`); asynchronously returns optional text.*

```mermaid
flowchart TD
    s1(["probeResolvedVersion"])
    s2{"the tool is missing?"}
    s1 --> s2
    s3["Return undefined"]
    s2 -- "Yes" --> s3
    s4{"the dist package exists?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["probeToolVersion(tool.exe, [...tool.prefix, -…"]
    s4 --> s6
```

- Returns nothing (`undefined`) if the tool is missing.
- When the dist package exists:
  - Sets the venv directory to `path.join(distPkg.ownerDir, ".venv")` when `tool.viaUv`, otherwise `path.dirname(path.dirname(tool.…`.
  - Sets the fast to whether `(tool.viaUv || fs.existsSync(path.join(venvDir, "pyvenv.cfg"))) ? readVenvDistVersi…`.
  - Returns the fast if the fast exists or the dist package's name is "crosshair-tool".
- Delegates to `probeToolVersion(tool.exe, [...tool.prefix, "--version"], cwd)`.

*Source: [python.ts:369–383](../../../../../packages/vibestack/src/targets/python.ts#L369-L383)*

### `binStamp(bin)`

*Takes `bin` (optional text); returns text.*

- Returns "" if the bin is missing.
- Tries to returns ``${bin}@${formatStamp(fs.statSync(bin, { bigint: true }))}``; if that fails, returns the bin.

*Source: [python.ts:388–395](../../../../../packages/vibestack/src/targets/python.ts#L388-L395)*

### `toolSignature(tool)`

*Takes `tool` (optional `ResolvedPyTool`); returns text.*

Returns tool ? `${binStamp(tool.exe)}\0${tool.prefix.join(" ")}` : ".

*Source: [python.ts:397–399](../../../../../packages/vibestack/src/targets/python.ts#L397-L399)*

### `resolvePipAuditBin(ownerDir, root?)`

*Takes `ownerDir` (text) and optional `root` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolvePipAuditBin"])
    s2["executableInVenv(ownerDir, pip-audit)"]
    s1 --> s2
    s3{"the owner venv exists?"}
    s2 --> s3
    s4["Return ownerVenv"]
    s3 -- "Yes" --> s4
    s5{"the root exists and path.resolve(root) is n…?"}
    s3 --> s5
    s6["executableInVenv(root, pip-audit)"]
    s5 -- "Yes" --> s6
    s7["onPath(pip-audit)"]
    s5 --> s7
```

- Calls `executableInVenv(ownerDir, "pip-audit")`.
- Returns the owner venv if the owner venv exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, "pip-audit")`.
  - Returns the root venv if the root venv exists.
- Delegates to `onPath("pip-audit")`.

*Source: [python.ts:401–409](../../../../../packages/vibestack/src/targets/python.ts#L401-L409)*

### `DEFAULT_FP_SCOPE`

| Key | Value |
| :--- | :--- |
| `types` | "auto" |
| `lint` | true |
| `format` | true |
| `semgrep` | true |

*Source: [python.ts:419–424](../../../../../packages/vibestack/src/targets/python.ts#L419-L424)*

### `fingerprintPython(ownerDir, root?, scope?)`

*Takes `ownerDir` (text), optional `root` (text), and optional `scope` (`PythonFingerprintScope`); asynchronously returns `TargetFingerprint`.*

- Sets the working directory to the owner directory when `fs.existsSync(ownerDir)`, otherwise `process.cwd()`.
- Calls `resolvePythonExecutable(ownerDir, root)`.
- Calls `onPath("uv")`.
- Sets the types mode to the scope's types.
- Sets the want pyright to typesMode === "pyright" || typesMode === "auto.
- Sets the want based pyright to typesMode === "basedpyright.
- Sets the want ty to typesMode === "ty.
- Sets the want mypy to typesMode === "mypy.
- Calls `Boolean(scope.lint || scope.format)`.
- Sets the want semgrep to whether `Boolean(scope.semgrep)` and `fs.existsSync(path.join(ownerDir, "gen", "_vibestack.semg…`.
- Sets the want crosshair to scope.verify === "crosshair.
- Sets the pyright tool to `resolvePythonTool("pyright", ownerDir, root)` when the want pyright exists, otherwise nothing (`undefined`).
- Sets the basedpyright tool to `resolvePythonTool("basedpyright", ownerDir, root)` when the want based pyright exists, otherwise nothing (`undefined`).
- Sets the ty tool to `resolvePythonTool("ty", ownerDir, root)` when the want ty exists, otherwise nothing (`undefined`).
- Sets the mypy tool to `resolvePythonTool("mypy", ownerDir, root)` when the want mypy exists, otherwise nothing (`undefined`).
- Sets the ruff tool to `resolvePythonTool("ruff", ownerDir, root)` when the want ruff exists, otherwise nothing (`undefined`).
- Sets the semgrep bin to `onPath("semgrep")` when the want semgrep exists, otherwise nothing (`undefined`).
- Sets the crosshair tool to `resolvePythonTool("crosshair", ownerDir, root)` when the want crosshair exists, otherwise nothing (`undefined`).
- Joins `[
    ownerDir,
    root ?? "",
    typesMode ?? "",
    String(wantRuff),
    String(wantSemgrep),
    String(wantCrosshair),
    binStamp(pyBin),
    binStamp(uvBin),
    toolSignature(pyrightTool),
    toolSignature(basedpyrightTool),
    toolSignature(tyTool),
    toolSignature(mypyTool),
    toolSignature(ruffTool),
    binStamp(semgrepBin),
    toolSignature(crosshairTool),
  ]` with "\x01".
- Looks up the cache key in the fingerprint cache.
- Returns the cached if the cached exists.
- Calls `(async (): Promise<TargetFingerprint> => { const [pyVer, uvVer, pyrightVer, basedpyrigh…`.
- If the fingerprint cache's size is at least the maximum fingerprint cache (`MAX_FINGERPRINT_CACHE`), calls `fingerprintCache.clear()`.
- Saves the cache key in the fingerprint cache.
- Calls `pending.catch(() => fingerprintCache.delete(cacheKey))`.
- Returns the pending.

*Source: [python.ts:426–501](../../../../../packages/vibestack/src/targets/python.ts#L426-L501)*

### `DIRECT_REPLAY_SNIPPET`

*Returns text.*

Joins `[
  "import sys",
  "from gen.test_replay import test_initial_invariants, replay_traces",
  "test_initial_invariants()",
  "if replay_traces(sys.stdin, sys.argv[1] == '1') != int(sys.argv[2]):",
  "    raise ValueError('incomplete Python replay')",
]` with "\n".

*Source: [python.ts:505–511](../../../../../packages/vibestack/src/targets/python.ts#L505-L511)*

### `runPythonReplayItems(items)`

*Takes `items` (list of `ReplayItem`).*

```mermaid
flowchart TD
    s1(["runPythonReplayItems"])
    s2{"the items is empty?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Set first"]
    s2 --> s4
    s5["resolvePythonInterpreter(first.ownerDir, firs…"]
    s4 --> s5
    s6{"the py cmd is missing?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["items.reduce((total, item) = total + item.req…"]
    s6 --> s8
    s9["runtimePycache()"]
    s8 --> s9
    s10["exec( pyCmd.exe, [...pyCmd.prefix, -X, utf8, …"]
    s9 --> s10
    s11["Trims whitespace from ${outcome.stdout}${outc…"]
    s10 --> s11
    s12["Set ok"]
    s11 --> s12
    s13{"the ok exists?"}
    s12 --> s13
    s14["Handle branch"]
    s13 -- "Yes" --> s14
    s15{"the items' length is 1?"}
    s13 --> s15
    s16["items[0]!.resolve({ ok: false, summary: gen…"]
    s15 -- "Yes" --> s16
    s17["For each item in items"]
    s15 --> s17
```

- Returns if the items is empty.
- Sets the first to `items[0]!.req`.
- Calls `resolvePythonInterpreter(first.ownerDir, first.root)`.
- When the py cmd is missing:
  - Walks through each item in the items:
    - Calls `item.resolve({ ok: false, summary: "python3 is not installed; cannot replay Python core…`.
  - Returns.
- Calls `items.reduce((total, item) => total + item.req.traces.length, 0)`.
- Calls `runtimePycache()`.
- Awaits `exec( pyCmd.exe, [...pyCmd.prefix, "-X", "utf8", "-c", DIRECT_REPLAY_SNIPPET, first.wir…`.
- Trims whitespace from ``${outcome.stdout}${outcome.stderr}${outcome.stopped ? `\n${outcome.stopped}` : ""}``.
- Sets the ok to whether the outcome's status is 0 and the outcome's stopped is missing.
- When the ok exists:
  - Walks through each item in the items:
    - If `item.kept`, calls `store(item.req.memory, item.kept, true)`.
    - Calls `item.resolve({ ok: true, summary: item.okSummary, detail, cacheable: !!item.kept })`.
  - Returns.
- When the items' length is 1:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Python disagreed with Quint during r…`.
  - Returns.
- Walks through each item in the items:
  - Awaits `runPythonReplayItems([item])`.

*Source: [python.ts:513–555](../../../../../packages/vibestack/src/targets/python.ts#L513-L555)*

### `preparePythonReplayItem(req, fingerprints?)`

*Takes `req` (`ReplayRequest`) and optional `fingerprints` (map from text to text); asynchronously returns `PreparedReplay`.*

```mermaid
flowchart TD
    s1(["preparePythonReplayItem"])
    s2["missingReplayEvidence(req)"]
    s1 --> s2
    s3{"the missing exists?"}
    s2 --> s3
    s4["Return { immediate: missing }"]
    s3 -- "Yes" --> s4
    s5["Builds path from req.ownerDir / gen / test_re…"]
    s3 --> s5
    s6{"!fs.existsSync(testFile)?"}
    s5 --> s6
    s7["Return { immediate: { ok: false, summary: n…"]
    s6 -- "Yes" --> s7
    s8["resolvePythonInterpreter(req.ownerDir, req.ro…"]
    s6 --> s8
    s9{"the py cmd is missing?"}
    s8 --> s9
    s10["Return { immediate: { ok: false, summary: P…"]
    s9 -- "Yes" --> s10
    s11["Maps each item of req.traces ((trace) = wireJ…"]
    s9 --> s11
    s12["Set trace content"]
    s11 --> s12
    s13["digest(traceContent)"]
    s12 --> s13
    s14["fingerprintPython(req.ownerDir, req.root, {})"]
    s13 --> s14
    s15["Set gen inputs"]
    s14 --> s15
    s16{"the gen inputs exists?"}
    s15 --> s16
    s17["Stores req.ownerDir → genInputs in fingerpr…"]
    s16 -- "Yes" --> s17
    s18["path.relative(req.root, req.ownerDir).replace…"]
    s16 --> s18
    s19["Set kept"]
    s18 --> s19
    s20["Set ok summary"]
    s19 --> s20
    s21{"the kept exists and recallboolean(req.memor…?"}
    s20 --> s21
    s22["Return { immediate: { ok: true, summary: ${…"]
    s21 -- "Yes" --> s22
    s23(["Return { traceContent, kept, okSummary }"])
    s21 --> s23
```

- Calls `missingReplayEvidence(req)`.
- Returns `{ immediate: missing }` if the missing exists.
- Builds a temporary path alongside the destination.
- Returns an object containing `immediate`, `ok`, and `summary` if `!fs.existsSync(testFile)`.
- Calls `resolvePythonInterpreter(req.ownerDir, req.root)`.
- Returns an object containing `immediate`, `ok`, and `summary` if the py cmd is missing.
- Transforms each item of the request's traces.
- Sets the trace content to ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)`.
- Awaits `fingerprintPython(req.ownerDir, req.root, {})`.
- Sets the gen inputs to `fingerprints?.get(req.ownerDir)` (falling back to `computePythonFingerprint(path.join(req.ownerDir,…`).
- If the gen inputs exists, saves the request's owner directory in the fingerprints.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `genInputs ? await entry(req.root, "action", `py-replay:${relOwner}:${req.spec.name}…`.
- Sets the ok summary to ``generated Python agrees with Quint on ${req.traces.length} traces``.
- Returns an object containing `immediate`, `ok`, `summary`, `okSummary`, and `detail` when the kept exists and `recall<boolean>(req.memory, kept)`, otherwise returns `traceContent`, `kept`, and `okSummary`.

*Source: [python.ts:557–589](../../../../../packages/vibestack/src/targets/python.ts#L557-L589)*

### `replayPythonBatch(reqs)`

*Takes `reqs` (list of `ReplayRequest`); asynchronously returns list of `StageOutcome`.*

Sets the fingerprints to `new Map<string, string>()`, then delegates to `runGroupedReplayBatch(reqs, (req) => preparePythonReplayItem(req, fingerprints), runPyt…`.

*Source: [python.ts:591–594](../../../../../packages/vibestack/src/targets/python.ts#L591-L594)*

### `replayPythonOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `StageOutcome`.*

Awaits `preparePythonReplayItem(req)`, returns the prep's immediate if `"immediate" in prep`, sets the key to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}``, and returns `new Promise<StageOutcome>((resolve) => { let queue = pythonReplayQueues.get(key); if (!qu…`.

*Source: [python.ts:596–618](../../../../../packages/vibestack/src/targets/python.ts#L596-L618)*

### `runToolStep(exe, args, cwd, env, signal?)`

*Takes `exe` (text), `args` (list of text), `cwd` (text), `env` (`NodeJS.ProcessEnv`), and optional `signal` (`AbortSignal`); asynchronously returns `{ ok: boolean; out: string; }`.*

Awaits `exec(exe, args, cwd, env, undefined, signal)`, trims whitespace from ``${r.stdout}${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}``, and returns `{ ok: r.status === 0 && !r.stopped, out }`.

*Source: [python.ts:620–630](../../../../../packages/vibestack/src/targets/python.ts#L620-L630)*

### `lookupPythonStageCache(root, stage, dirPrefix, format, ownerDir, mode, memory, fresh?, extraKey?, fpScope?, files?)`

*Takes `root` (text), `stage` ("types", "tests", or "action"), `dirPrefix` (text), `format` (text), `ownerDir` (text), `mode` (`TestProfile`), `memory` (`TypecheckRequest["memory"]`), optional `fresh` (yes/no flag), optional `extraKey` (map from text to text), optional `fpScope` (`PythonFingerprintScope`), and optional `files` (`PythonFiles`); asynchronously returns `{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint; }`.*

- Sets the fp kind to "tests" when the stage is "tests", otherwise "types".
- Calls `computePythonFingerprint(ownerDir, fpKind, mode, files)`.
- Awaits `fingerprintPython(ownerDir, root, fpScope)`.
- Sets the kept to whether the fresh is missing and `inputs !== undefined ? await (stage === "tests" ? withTestsTools(false, (…`.
- Sets the hit to `kept && recall<PythonStageCache>(memory, kept)`.
- Returns an object containing `kept`, `cached`, `ok`, `summary`, and `detail`.

*Source: [python.ts:632–659](../../../../../packages/vibestack/src/targets/python.ts#L632-L659)*

### `installPythonTool(pkg, stage)`

*Takes `pkg` (text) and `stage` ("types", "tests", or "verify"); returns text.*

Returns ``Run uv sync in the Python owner. If ${pkg} is undeclared, run uv add --dev ${pkg}. Then …`.

*Source: [python.ts:664–666](../../../../../packages/vibestack/src/targets/python.ts#L664-L666)*

### `missingPythonChecker(name, detail?)`

*Takes `name` (text) and optional `detail` (text); returns `{ failure: string; }`.*

Sets the package to "ruff" when the name is "ruff-format", otherwise the name, then returns an object containing `failure`, `name`, and `pkg`.

*Source: [python.ts:668–671](../../../../../packages/vibestack/src/targets/python.ts#L668-L671)*

### `auditPythonOwner(req, required)`

*Takes `req` (`TypecheckRequest`) and `required` (yes/no flag); asynchronously returns optional `StageOutcome`.*

- Calls `resolvePipAuditBin(req.ownerDir, req.root)`.
- Returns `required ? { ok: false, summary: "pip-audit is required for Python advisory verification"…` if the audit is missing.
- Calls `resolvePythonExecutable(req.ownerDir, req.root)`.
- Sets the site to `venvSitePackagesDir(path.join(req.ownerDir, ".venv"))` (falling back to `venvSitePackagesDir(path.j…`).
- Returns an object containing `ok` and `summary` if the required exists and the site is missing and the python is missing or `path.dirname(python)` is not `path.dirname(audit)`.
- Sets the arguments to `["--path", site]` when the site exists, otherwise `["--local"]`.
- Awaits `runToolStep(audit, args, req.ownerDir, buildPythonEnv(req.ownerDir, undefined, req.root…`.
- Sets the offline to whether the required is missing and the report's ok is missing and `!PIP_AUDIT_VULN_RE.test(report.out)` and `PIP_AUDIT_OFFLINE…`.
- Returns an object containing `ok` and `summary`.

*Source: [python.ts:675–696](../../../../../packages/vibestack/src/targets/python.ts#L675-L696)*

### `typecheckPythonOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns optional `StageOutcome`.*

Returns nothing (`undefined`) if the request's owner stages types is "skip", runs `checkPythonSources(req)` and `req.owner.stages.audit === "skip" || req.owner.stages.verif…` concurrently, and returns the checks when the audit is missing, otherwise returns an object containing `ok`, `summary`, and `detail`.

*Source: [python.ts:698–711](../../../../../packages/vibestack/src/targets/python.ts#L698-L711)*

### `checkPythonSources(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `StageOutcome`.*

- Sets the types mode to the request's owner stages types.
- Calls `Boolean(req.frozen)`.
- Sets the skip lint to (req.owner.stages as { readonly lint?: string }).lint === "skip.
- Sets the skip format to req.owner.stages.format === "skip.
- Awaits `lookupPythonStageCache( req.root, "types", req.dirPrefix, "py-types-v9", req.ownerDir, …`.
- Returns the cached if the cached exists.
- Calls `buildPythonEnv(req.ownerDir, undefined, req.root)`.
- Calls `discoverPythonPackages(req.ownerDir)`.
- Helper **`existingExtra(names)`** — Filters the names to items where `fs.existsSync(path.join(req.ownerDir, d))`.
- Sets the user code dirs to `[...new Set([...pkgDirs, ...existingExtra(["tests", "test"])])]`.
- Sets the pyright dirs to `[...new Set([...userCodeDirs, ...existingExtra(["gen"])])]`.
- Sets the ty dirs to `[...new Set([...userCodeDirs, ...existingExtra(["emulators", "gen"])])]`.
- Sets the semgrep dirs to `[...new Set([...userCodeDirs, ...existingExtra(["emulators"])])]`.
- Sets the ruff dirs to the user code dirs when `userCodeDirs.length`, otherwise the pyright dirs.
- Helper **`runPolicyCheck()`** — Awaits `lintPolyglotOwner(req.ownerDir, "python")`, then returns an object containing `ran` and `failure`.
- Helper **`runTypeChecker()`:**
  - When the types mode is "ty":
    - Calls `resolvePythonTool("ty", req.ownerDir, req.root)`.
    - If the ty tool is missing, delegates to `missingPythonChecker("ty")`.
    - Sets the targets to the ty dirs when `tyDirs.length`, otherwise the pyright dirs.
    - Returns an empty object if the targets' length is missing.
    - Sets the venv arguments to `["--python", ".venv"]` when `fs.existsSync(path.join(req.ownerDir, ".venv"))`, otherwise an empty list.
    - Awaits `runToolStep(tyTool.exe, [...tyTool.prefix, "check", ...venvArgs, ...targets], req.owner…`.
    - If the r's ok is missing and `tyTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("ty", r.out)`.
    - Returns an object containing `ran` and `failure`.
  - When the types mode is "basedpyright":
    - Calls `resolvePythonTool("basedpyright", req.ownerDir, req.root)`.
    - If the bp tool is missing, delegates to `missingPythonChecker("basedpyright")`.
    - Calls `readPyrightConfig(req.ownerDir, "basedpyright")`.
    - Returns `{ ran: "basedpyright", failure: config.error }` if `config?.error`.
    - Returns an empty object if the config is missing and the pyright dirs' length is missing.
    - Sets the arguments to `config ? [...bpTool.prefix, ...(config.interpreter ? ["--pythonpath", config.interp…`.
    - Awaits `runToolStep(bpTool.exe, args, req.ownerDir, env, req.memory.actionSignal)`.
    - If the r's ok is missing and `bpTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("basedpyright", r.out)`.
    - Returns an object containing `ran` and `failure`.
  - When the types mode is "mypy":
    - Calls `resolvePythonTool("mypy", req.ownerDir, req.root)`.
    - If the mypy tool is missing, delegates to `missingPythonChecker("mypy")`.
    - Sets the targets to the pyright dirs.
    - Returns an empty object if the targets' length is missing.
    - Awaits `runToolStep(mypyTool.exe, [...mypyTool.prefix, "--strict", ...targets], req.ownerDir, e…`.
    - If the r's ok is missing and `mypyTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("mypy", r.out)`.
    - Returns an object containing `ran` and `failure`.
  - Calls `resolvePythonTool("pyright", req.ownerDir, req.root)`.
  - If the pyright tool is missing, delegates to `missingPythonChecker("pyright")`.
  - Calls `readPyrightConfig(req.ownerDir, "pyright")`.
  - Returns `{ ran: "pyright", failure: config.error }` if `config?.error`.
  - Returns an empty object if the config is missing and the pyright dirs' length is missing.
  - Sets the pyright arguments to `config ? [...pyrightTool.prefix, ...(config.interpreter ? ["--pythonpath", config.i…`.
  - Awaits `runToolStep(pyrightTool.exe, pyrightArgs, req.ownerDir, env, req.memory.actionSignal)`.
  - If the r's ok is missing and `pyrightTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("pyright", r.out)`.
  - Returns an object containing `ran` and `failure`.
- Sets the ruff tool to whether the skip lint is missing or the skip format is missing and `ruffDirs.length ? resolvePythonTool("ruff", req.owner…`.
- Helper **`runRuffLint()`:**
  - Returns an empty object if the skip lint exists or the ruff dirs' length is missing.
  - If the ruff tool is missing, delegates to `missingPythonChecker("ruff")`.
  - Sets the ruff arguments to `userCodeDirs.length ? [ ...ruffTool.prefix, "check", "--extend-select", RUFF_BASELI…`.
  - Awaits `runToolStep(ruffTool.exe, ruffArgs, req.ownerDir, env, req.memory.actionSignal)`.
  - If the r's ok is missing and `ruffTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("ruff", r.out)`.
  - Returns an object containing `ran` and `failure`.
- Helper **`runRuffFormat()`:**
  - Returns an empty object if the skip format exists or the user code dirs' length is missing.
  - If the ruff tool is missing, delegates to `missingPythonChecker("ruff-format")`.
  - Awaits `runToolStep(ruffTool.exe, [...ruffTool.prefix, "format", "--check", ...userCodeDirs], r…`.
  - If the r's ok is missing and `ruffTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`, delegates to `missingPythonChecker("ruff-format", r.out)`.
  - Returns an object containing `ran` and `failure`.
- Helper **`runSemgrep()`:**
  - Calls `onPath("semgrep")`.
  - Builds a temporary path alongside the destination.
  - Returns an empty object if the semgrep bin is missing or `!fp.extra?.semgrep` or `!fs.existsSync(semgrepConfig)` or the semgrep dirs' length is missing.
  - Awaits `runToolStep(semgrepBin, ["--config", "gen/_vibestack.semgrep.yml", "--error", ...semgre…`.
  - Returns an object containing `ran` and `failure`.
- Helper **`runUvLockCheck()`:**
  - Returns an empty object if the frozen is missing or `!fs.existsSync(path.join(req.ownerDir, "uv.lock"))`.
  - Calls `onPath("uv")`.
  - Returns an object containing `ran` and `failure` if the uv bin is missing.
  - Awaits `runToolStep(uvBin, ["lock", "--check"], req.ownerDir, env, req.memory.actionSignal)`.
  - Returns an object containing `ran` and `failure`.
- Runs `runPolicyCheck()` and `runTypeChecker()` and `runRuffLint()` and `runRuffFormat()` and `runSemgrep()` and `runUvLockCheck()` concurrently.
- Sets the ran to an empty list.
- Sets the failures to an empty list.
- Walks through each check in the checks:
  - If `check.ran`, appends its ran to the ran.
  - If `check.failure`, appends its failure to the failures.
- Sets the ok to whether the failures is empty.
- Sets the summary to ``Python static checks passed (${ran.join(", ")})`` when the ok exists, otherwise ``Python static checks fail…`.
- Joins `failures` with "\n\n".
- If the ok exists and the kept exists, calls `store(req.memory, kept, { ok, summary, detail } satisfies PythonStageCache)`.
- Returns `{ ok, summary, detail, cacheable: ok && !!kept }`.

*Source: [python.ts:713–896](../../../../../packages/vibestack/src/targets/python.ts#L713-L896)*

### `pytestCollectionPlugin(root)`

*Takes `root` (text); returns text.*

Returns `String.raw` import json, os, shlex, sys from pathlib import Path base = Path.cwd() root =…`.

*Source: [python.ts:898–937](../../../../../packages/vibestack/src/targets/python.ts#L898-L937)*

### `pytestCollection(dir, plugin, inputs)`

*Takes `dir` (text), `plugin` (text), and `inputs` (list of text); returns `{ files: Set<string>; dropped: Set<string>; passed: Set<string>; cacheable: boolean; }`.*

```mermaid
flowchart TD
    s1(["pytestCollection"])
    s2["Set files"]
    s1 --> s2
    s3["Set dropped"]
    s2 --> s3
    s4["Set passed"]
    s3 --> s4
    s5["Set known"]
    s4 --> s5
    s6["Set cacheable"]
    s5 --> s6
    s7["For each file in fs.readdirSync(dir)"]
    s6 --> s7
    s8{"[...files].some((file) = !known.has(file))?"}
    s7 --> s8
    s9["cacheable = false"]
    s8 -- "Yes" --> s9
    s10(["Return { files, dropped, passed, cacheable…"])
    s8 --> s10
```

- Sets the files to `new Set<string>()`.
- Sets the dropped to `new Set<string>()`.
- Sets the passed to `new Set<string>()`.
- Sets the known to `new Set(inputs.filter((file) => !isPythonDriverOrExploreFile(file)))`.
- Sets the cacheable to true.
- Walks through each file in `fs.readdirSync(dir)`:
  - When the file starts with plugin + "." or the file does not end with ".json":
    - Parses `fs.readFileSync(path.join(dir, file), "utf8")` as JSON.
    - Throws an error ("Invalid pytest collection report") if the record is not a record or the record's config is not a string or the record's volatile is not a boolean or the record's passed is not an array or `!Array.i…`.
    - Walks through each item in the record's files:
      - Adds the item to the files.
    - Walks through each item in the record's dropped:
      - Adds the item to the dropped.
    - Walks through each item in the record's passed:
      - Adds the item to the passed.
    - If `record.volatile` or `record.config` and the known does not contain the record's config or `record.imports.some((file) => !known.has(file))`, updates the cacheable to false.
- If `[...files].some((file) => !known.has(file))`, updates the cacheable to false.
- Returns `files`, `dropped`, `passed`, and `cacheable`.

*Source: [python.ts:939–960](../../../../../packages/vibestack/src/targets/python.ts#L939-L960)*

### `runPythonTests(req)`

*Takes `req` (`TestRequest`); asynchronously returns optional `StageOutcome`.*

- Returns nothing (`undefined`) if the request's owner stages tests is "skip".
- Calls `collectOwnerFiles(req.ownerDir, req.root)`.
- Sets the all files to the inputs' files.
- Filters the all files to items where the direction is a python test file.
- Builds a temporary path alongside the destination.
- Sets the has gen props to whether the request's owner faces hypothesis is not false and `fs.existsSync(genPropsPath)`.
- Returns an object containing `ok`, `summary`, and `cacheable` if the test files' length is missing and the has gen props is missing.
- Calls `resolvePytestCommand(req.ownerDir, req.root)`.
- Returns an object containing `ok`, `summary`, and `detail` if the cmd is missing.
- Sets the total files to `testFiles.length + (hasGenProps ? 1 : 0)`.
- Takes the smaller of `totalFiles` and `req.maxWorkers && req.maxWorkers > 0 ? req.maxW…`.
- Sets the xdist to whether the workers exceeds 1 and `hasPytestXdist(req.ownerDir, req.root)`.
- Awaits `lookupPythonStageCache( req.root, "tests", req.dirPrefix, "py-tests-v7", req.ownerDir, …`.
- Returns the cached if the cached exists.
- Calls `runtimePycache()`.
- Sets the plugin to ``vibestack_collection_${digest(bytecode.path).slice(0, 16)}``.
- Writes file `path.join(bytecode.path, `${plugin}.py`)`.
- Calls `buildPythonEnv( req.ownerDir, { PYTHONPYCACHEPREFIX: bytecode.path, ...(req.mode === "n…`.
- Updates `env.PYTHONPATH = bytecode.path + path.delimiter + env.PYTHONPATH`.
- Sets the test targets to an empty list.
- When `testFiles.length`:
  - Walks through each directory name in `["tests", "test"]`:
    - If `fs.existsSync(path.join(req.ownerDir, dirName))`, appends the directory name to the test targets.
- Walks through each file in the test files:
  - If `!/^tests?\//.test(file)`, appends the file to the test targets.
- If the has gen props exists, appends "gen/test_properties.py" to the test targets.
- Sets the xdist arguments to `["-n", String(workers), "--dist=loadfile"]` when the xdist exists, otherwise an empty list.
- Filters the all files to items where `/^tests?\/.*\.py$/.test(file)` and `isPythonDriverOr…`.
- Builds a temporary path alongside the destination.
- Sets the arguments to `[ ...cmd.prefix, "-p", plugin, "-q", "--no-header", ...xdistArgs, "--ignore=gen/tes…`.
- Awaits `runToolStep(cmd.exe, args, req.ownerDir, env, req.memory.actionSignal)`.
- Returns an object containing `ok`, `summary`, and `detail` if the r's ok is missing and `cmd.viaUv ? MISSING_PYTHON_TOOL.test(r.out) : /No module named pytest\s*$/.test(r.out)`.
- Sets the cacheable to false.
- When `r.ok`:
  - Calls `pytestCollection(bytecode.path, plugin, allFiles)`.
  - Updates the cacheable to whether `inputs.cacheable` and `collection.cacheable`.
  - Sets the cases to `parseJunitXml(fs.readFileSync(reportPath, "utf8"))` when `fs.existsSync(reportPath)`, otherwise an empty list.
  - Sets the executed to `collection.passed.size > 0 && cases.some((item) => item.status === "passed")`.
  - Calls `collection.passed.has("gen/test_properties.py")`.
  - When `cases.some((item) => item.status === "failed")` or the executed is missing or the has gen props exists and the generated is missing or `(testFiles.length && !testFiles.some((file) =…`:
    - Sets the missing to "tests" when the executed is missing, otherwise whether the has gen props exists and `!generated ? "generated properties" : "project…`.
    - Returns an object containing `ok`, `summary`, `missing`, and `detail`.
  - Walks through each file in the test files:
    - When `!(collection.files.has(file))`:
      - Splits `fs.readFileSync(path.join(req.ownerDir, file), "utf8")` on /\r?\n/.
      - If `scanPythonTestDefs(lines).some((test) => !test.inactive)`, calls `collection.dropped.add(file)`.
  - Returns an object containing `ok`, `summary`, and `detail` if `collection.dropped.size`.
- Sets the summary to whether `r.ok ? `Python tests passed (${totalFiles} test target${totalFiles` is `1 ? "" : "s"…`.
- If the cacheable exists and the kept exists, calls `store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache)`.
- Returns `{ ok: r.ok, summary, detail: r.out, cacheable }`.

*Source: [python.ts:962–1062](../../../../../packages/vibestack/src/targets/python.ts#L962-L1062)*

### `verifyPythonOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns optional `StageOutcome`.*

- If the request's owner stages verify is "audit", delegates to `auditPythonOwner(req, true)`.
- Returns nothing (`undefined`) if the request's owner stages verify is not "crosshair".
- Calls `discoverPythonPackages(req.ownerDir)`.
- Returns an object containing `ok` and `summary` if the verify dirs' length is missing.
- Calls `resolvePythonTool("crosshair", req.ownerDir, req.root)`.
- Returns an object containing `ok`, `summary`, and `detail` if the crosshair tool is missing.
- Sets the source to `path.resolve(req.ownerDir, "src") + path.sep`.
- Sets the sources to nothing (`undefined`).
- Tries to updates the sources to the request's source files (falling back to `(fs.existsSync(src) ? readSrc(req.root) : […`); if that fails, returns an object containing `ok`, `summary`, and `detail`.
- Calls `sources.flatMap(({ file, code, python }) => python && path.resolve(req.root, file).star…`.
- Sets the snapshot to `new Set(contracts.map(({ file }) => file))`.
- Helper **`drift()`:**
  - Helper **`changed(file)`** — Returns an object containing `ok`, `summary`, and `file`.
  - Walks through each item in the contracts:
    - Calls `fileDigestIfExists(path.resolve(req.root, file))`.
    - If the current is not the hash and the current is not `digest("\uFEFF" + code)`, delegates to `changed(file)`.
  - Walks through each file in `filesUnder(req.root, path.relative(req.root, src))`:
    - When the file ends with ".py" or the snapshot already contains the file:
      - Tries the following:
        - Reads file `path.resolve(req.root, file)`.
        - If the bytes does not have python directive, skips to the next iteration.
        - Calls `new TextDecoder("utf-8", { fatal: true }).decode(bytes)`.
        - If `pythonContract(req.root, req.ownerDir, file, code)`, delegates to `changed(file)`.
        On failure:
          - Delegates to `changed(file)`.
  - Returns nothing (`undefined`).
- Sets the checker directory to `path.join(req.ownerDir, ".venv")` when `crosshairTool.viaUv`, otherwise `path.dirname(path.dirname(…`.
- Calls `readVenvDistVersion(checkerDir, "crosshair-tool")`.
- Calls `readVenvDistVersion(checkerDir, "z3-solver")`.
- Calls `Boolean(checker && solver)`.
- Awaits `lookupPythonStageCache( req.root, "action", `py-verify:${req.dirPrefix}`, "py-verify-cr…`.
- Sets the outcome to `drift()` (falling back to the cached).
- Returns the outcome if the outcome exists.
- Calls `runtimePycache()`.
- Sets the locations to `new Map<string, string>()`.
- Sets the expected to `new Set<string>()`.
- Calls `fs.realpathSync(bytecode.path)`.
- Walks through each item in the contracts:
  - Builds a temporary path alongside the destination.
  - Writes file `target`.
  - Appends the target to the verify dirs.
  - Walks through each entry (`line`, `origin`, and `post`) in the python's clauses:
    - Sets the key to ``${target}:${line}``.
    - Updates `Stores `key` → ``${file}:${origin}`` in `locations``.
    - If the post exists, adds the key to the expected.
- Awaits `runToolStep( crosshairTool.exe, [...crosshairTool.prefix, "check", "--report_all", ...v…`.
- Returns an object containing `ok`, `summary`, and `detail` if the r's ok is missing and `crosshairTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`.
- Calls `drift()`.
- Returns the changed if the changed exists.
- Sets the confirmed to 0.
- Transforms each item of `r.out.split(/\r?\n/).filter(Boolean)`.
- Sets the ok to whether `r.ok` and the confirmed exceeds 0 and the confirmed is the reports' length and the expected's size is 0.
- Walks through each key in the expected:
  - Appends ``${locations.get(key)}: CrossHair did not confirm this #@ e…` to the reports.
- If the ok is missing and the confirmed is missing and `r.ok` and the expected's size is missing, appends Add a #@ ensures clause before the first statement of a pu… to the reports.
- Joins `reports` with "\n".
- Sets the summary to whether `ok ? `CrossHair confirmed ${confirmed} contract condition${confirmed` is `1 ? "" : "…`.
- If the ok exists and the kept exists, calls `store(req.memory, kept, { ok: true, summary, detail } satisfies PythonStageCache)`.
- Returns an object containing `ok` and `detail`.

*Source: [python.ts:1064–1184](../../../../../packages/vibestack/src/targets/python.ts#L1064-L1184)*

### `pythonTarget`

| Key | Value |
| :--- | :--- |
| `id` | "python" |
| `label` | "Python" |
| `mode` | "native-core" |
| `extensions` | PY_EXTENSIONS |
| `manifestFiles` | PY_MANIFESTS |
| `lockFiles` | PY_LOCKFILES |
| `ignoreDirs` | PY_IGNORE_DIRS |
| `emitOwner` | emitPythonOwner |
| `replay` | replayPythonOwner |
| `typecheck` | typecheckPythonOwner |
| `runTests` | runPythonTests |
| `verify` | verifyPythonOwner |
| `fingerprint` | fingerprintPython |
| `fastStamps` | collectPythonStamps |
| `inputFingerprint` | computePythonFingerprint |
| `isTestFile` | isPythonTestFile |

*Source: [python.ts:1186–1203](../../../../../packages/vibestack/src/targets/python.ts#L1186-L1203)*
