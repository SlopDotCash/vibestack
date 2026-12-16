# python.ts

*Source: [packages/vibestack/src/targets/python.ts](../../../../../packages/vibestack/src/targets/python.ts) · TypeScript · rev `1d5b95dd567d`*

## Types & Contracts

- **`PythonStageCache`** *(interface)* — readonly `ok: boolean`, readonly `summary: string`, readonly `detail: string` · [python.ts:42–46](../../../../../packages/vibestack/src/targets/python.ts#L42-L46)
- **`ResolvedPyTool`** *(interface)* — readonly `exe: string`, readonly `prefix: string[]`, readonly `viaUv: boolean` · [python.ts:48–52](../../../../../packages/vibestack/src/targets/python.ts#L48-L52)
- **`PythonFiles`** *(interface)* — `files: string[]`, `cacheable: boolean` · [python.ts:58–61](../../../../../packages/vibestack/src/targets/python.ts#L58-L61)
- **`PythonFingerprintScope`** *(interface)* — readonly `types?: string`, readonly `lint?: boolean`, readonly `format?: boolean`, readonly `semgrep?: boolean`, readonly `verify?: string` · [python.ts:411–417](../../../../../packages/vibestack/src/targets/python.ts#L411-L417)

## Behavior

### `wireJson(value)`

*Takes `value`; returns `string`.*

Delegates to `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [python.ts:54–56](../../../../../packages/vibestack/src/targets/python.ts#L54-L56)*

### `walkPythonFiles(dir, relBase, out)`

*Takes `dir` (`string`), `relBase` (`string`), and `out` (`PythonFiles`).*

- Sets the entries to nothing (`undefined`).
- Tries the following:
  - Updates the entries to `fs.readdirSync(dir, { withFileTypes: true })`.
  On failure:
    - Updates `out.cacheable = false`.
    - Returns.
- Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
- Walks through each item in the entries:
  - When `!(PY_IGNORE_SET.has(item.name))`:
    - Sets the direction to ``${relBase}/${item.name}`` when the direction base exists, otherwise its name.
    - When `item.isDirectory()`:
      - If its name does not start with ".", calls `walkPythonFiles(path.join(dir, item.name), rel, out)`.
    - Otherwise:
      - When `item.isSymbolicLink()`:
        - Calls `fs.statSync(path.join(dir, item.name), { throwIfNoEntry: false })`.
        - If `isPythonInput(item.name)` or `target?.isDirectory()`, updates `out.cacheable = false`.
        - If `isPythonInput(item.name)` and `target?.isFile()`, appends the direction to the out's files.
      - Otherwise:
        - If `item.isFile()` and `isPythonInput(item.name)`, appends the direction to the out's files.

*Source: [python.ts:63–83](../../../../../packages/vibestack/src/targets/python.ts#L63-L83)*

### `collectOwnerFiles(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `PythonFiles`.*

- Sets the files to an empty list.
- If the root exists, appends `...inheritedPytestFiles(root, ownerDir).map((file) => path.…` to the files.
- Walks through each name in `[...PY_MANIFESTS, ...PY_LOCKFILES, ...PY_CONFIG_FILES]`:
  - If `fs.existsSync(path.join(ownerDir, name))`, appends the name to the files.
- Sets the out to `{ files, cacheable: !fs.lstatSync(ownerDir, { throwIfNoEntry: false })?.isSymbolicL…`.
- Calls `walkPythonFiles(ownerDir, "", out)`.
- Returns `{ files: [...new Set(files)].sort(), cacheable: out.cacheable }`.

*Source: [python.ts:85–94](../../../../../packages/vibestack/src/targets/python.ts#L85-L94)*

### `isPythonTestFile(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns false if the direction posix path starts with "gen/" or `isPythonDriverOrExploreFile(relPosixPath)`, then delegates to `/(?:^|\/)(?:test_[^/]+\.py|[^/]+_test\.py)$/.test(relPosixPath)`.

*Source: [python.ts:96–99](../../../../../packages/vibestack/src/targets/python.ts#L96-L99)*

### `isPythonDriverOrExploreFile(relPosixPath)`

*Takes `relPosixPath` (`string`); returns `boolean`.*

Returns whether `/(?:^|\/)(?:tests?\/drivers\/|driver_[^/]+\.py$)/.test(relPosixPath)` or `/^tests?\/bombadi…`.

*Source: [python.ts:101–103](../../../../../packages/vibestack/src/targets/python.ts#L101-L103)*

### `computePythonFingerprint(ownerDir, kind, mode, knownFiles?)`

*Takes `ownerDir` (`string`), `kind` (`"types" | "tests" | "driver"`), `mode` (`string`), and optional `knownFiles` (`PythonFiles`); returns `string | undefined`.*

- Returns nothing (`undefined`) if `!fs.existsSync(ownerDir)`.
- Sets the inputs to `knownFiles ?? collectOwnerFiles(ownerDir)`.
- Returns nothing (`undefined`) if the inputs' cacheable is missing.
- Sets the files to the inputs' files.
- When the kind is "driver":
  - Updates the files to `files.filter((rel) => !isPythonTestFile(rel))`.
- Otherwise:
  - If the kind is "tests", updates the files to `files.filter((rel) => !isPythonDriverOrExploreFile(rel))`.
- Sets the parts to whether `[`python-inputs-v6:${kind}:${mode}`, targetEnvironment("python", kind` is `"tests")]`.
- Walks through each direction in the files:
  - Calls `path.join(ownerDir, rel)`.
  - Appends ``${rel}:${fileDigestIfExists(abs)}`` to the parts.
- Delegates to `digest(parts.join("\n"))`.

*Source: [python.ts:105–121](../../../../../packages/vibestack/src/targets/python.ts#L105-L121)*

### `collectPythonStamps(root, ownerDir, clock?)`

*Takes `root` (`string`), `ownerDir` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `readonly [string, string][]`.*

- Sets the out to an empty list.
- Walks through each direction in `collectOwnerFiles(ownerDir, root).files`:
  - Calls `path.join(ownerDir, rel)`.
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

*Takes `baseDir` (`string`) and `tool` (`string`); returns `string | undefined`.*

- Sets the bin directory to "Scripts" when the process' platform is "win32", otherwise "bin".
- Calls `path.join(baseDir, ".venv", binDir, `${tool}${EXE_SUFFIX}`)`.
- Tries the following:
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns the candidate.
  On failure:
    - Returns nothing (`undefined`).

*Source: [python.ts:141–150](../../../../../packages/vibestack/src/targets/python.ts#L141-L150)*

### `venvSitePackagesDir(venvDir)`

*Takes `venvDir` (`string`); returns `string | undefined`.*

- When the process' platform is "win32":
  - Calls `path.join(venvDir, "Lib", "site-packages")`.
  - Returns `fs.existsSync(winDir) ? winDir : undefined`.
- Calls `path.join(venvDir, "lib")`.
- Returns nothing (`undefined`) if `!fs.existsSync(libDir)`.
- Tries the following:
  - Walks through each item in `fs.readdirSync(libDir, { withFileTypes: true })`:
    - When `item.isDirectory()` and its name starts with "python":
      - Calls `path.join(libDir, item.name, "site-packages")`.
      - Returns the sp if `fs.existsSync(sp)`.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [python.ts:152–170](../../../../../packages/vibestack/src/targets/python.ts#L152-L170)*

### `readVenvDistVersion(venvDir, pkgName)`

*Takes `venvDir` (`string`) and `pkgName` (`string`); returns `string | undefined`.*

- Calls `venvSitePackagesDir(venvDir)`.
- Returns nothing (`undefined`) if the sp is missing.
- Calls `pkgName.toLowerCase().replaceAll("-", "_")`.
- Tries the following:
  - Walks through each item in `fs.readdirSync(sp)`:
    - When the item ends with ".dist-info":
      - Calls `item.toLowerCase()`.
      - When the lower starts with `${norm}-`:
        - Calls `path.join(sp, item, "METADATA")`.
        - When `fs.existsSync(meta)`:
          - Calls `/^Version:\s*(.+)$/m.exec(fs.readFileSync(meta, "utf8"))`.
          - Returns ``${pkgName} ${match[1]!.trim()}`` if the match exists.
  On failure:
    - Returns nothing (`undefined`).
- Returns nothing (`undefined`).

*Source: [python.ts:172–190](../../../../../packages/vibestack/src/targets/python.ts#L172-L190)*

### `hasPytestXdist(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `boolean`.*

- Walks through each base in `[ownerDir, ...(root && path.resolve(root) !== path.resolve(…`:
  - Calls `venvSitePackagesDir(path.join(base, ".venv"))`.
  - Returns true if the sp exists and `fs.existsSync(path.join(sp, "xdist"))`.
- Returns false.

*Source: [python.ts:192–198](../../../../../packages/vibestack/src/targets/python.ts#L192-L198)*

### `discoverPythonPackages(ownerDir)`

*Takes `ownerDir` (`string`); returns `string[]`.*

- Sets the pkgs to an empty list.
- If `fs.existsSync(path.join(ownerDir, "src"))`, appends "src" to the pkgs.
- Tries the following:
  - Walks through each item in `fs.readdirSync(ownerDir, { withFileTypes: true }).sort((a, …`:
    - If `item.isFile()` and its name ends with ".py" and `!isPythonTestFile(item.name)` and its name is not "conftest.py", appends ``./${item.name}`` to the pkgs.
    - If `item.isDirectory()` or the py ignore set (`PY_IGNORE_SET`) already contains its name or its name starts with ".", if `!(item.name === "src" || item.name === "gen" || item.name === "tests" || item.name === "test" || item.name === "emulators" || item.name === "…)`, if `fs.existsSync(path.join(ownerDir, item.name, "__init__.py"))`, appends its name to the pkgs.
  On failure:
    - Returns the pkgs.
- Returns the pkgs.

*Source: [python.ts:200–216](../../../../../packages/vibestack/src/targets/python.ts#L200-L216)*

### `pyrightTomlConfig(text, checker)`

*Takes `text` (`string`) and `checker` (`"pyright" | "basedpyright"`); returns `Record<string, unknown> | undefined`.*

Calls `parseToml(text)`, returns nothing (`undefined`) if `!isRecord(tool)`, sets the section to `tool[checker] ?? tool.pyright`, and returns `isRecord(section) ? section : undefined`.

*Source: [python.ts:218–223](../../../../../packages/vibestack/src/targets/python.ts#L218-L223)*

### `omittedPythonInput(ownerDir, include, exclude)`

*Takes `ownerDir` (`string`), `include` (`readonly unknown[] | undefined`), and `exclude` (`readonly unknown[]`); returns `string | undefined`.*

- Sets the inputs to `{ files: [], cacheable: true }`.
- Walks through each directory in `["gen", "src", "tests", "test"]`:
  - Calls `walkPythonFiles(path.join(ownerDir, dir), dir, inputs)`.
- Sets the matches to `(file: string, pattern: unknown): boolean => { if (typeof pattern !== "string") ret…`.
- Finds the entry in the inputs' files where `/\.pyi?$/.test(file)` and `(exclude.some((glob) => m…`.

*Source: [python.ts:225–235](../../../../../packages/vibestack/src/targets/python.ts#L225-L235)*

### `readPyrightConfig(ownerDir, checker)`

*Takes `ownerDir` (`string`) and `checker` (`"pyright" | "basedpyright"`); returns `{ error?: string; interpreter?: string; } | undefined`.*

- Calls `fs.existsSync(path.join(ownerDir, "pyrightconfig.json"))`.
- Sets the file to "pyrightconfig.json" when the JSON exists, otherwise "pyproject.toml".
- Calls `path.join(ownerDir, file)`.
- Returns nothing (`undefined`) if `!fs.existsSync(abs)`.
- Tries the following:
  - Calls `fs.readFileSync(abs, "utf8")`.
  - Sets the config to whether `JSON.parse(text) as Record<string, unknown>` when the JSON exists, otherwise `pyrightTomlConfig(text, checke…`.
  - Returns nothing (`undefined`) if the config is missing.
  - Sets the mode to the config's type checking mode.
  - Returns `{ error: `[${checker}]\n${file} must set typeCheckingMode to "strict" (got ${mode ? JSON.…` if the mode is not "strict" and `!(checker === "basedpyright" && mode === "all")`.
  - Sets the include to the config's include when `Array.isArray(config.include)`, otherwise nothing (`undefined`).
  - Calls `[config.ignore, config.exclude].flatMap((value) => Array.isArray(value) ? value : [])`.
  - Returns `{ error: `[${checker}]\n${file} must not ignore or exclude gen/. Restore generated module…` if `exclude.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen\/?$/.test(entry.trim().replaceAll("\\", "/")))`.
  - Calls `omittedPythonInput(ownerDir, include, exclude)`.
  - Returns `{ error: `[${checker}]\n${file} leaves ${omitted} unchecked. Include ${omitted.split("/")…` if the omitted exists.
  - Returns an empty object when `config.venv` or `config.venvPath` or `config.pythonPath` or `config.extends`, otherwise returns `{ interpreter: executableInVenv(ownerDir, "python") ?? executableInVenv(ownerDir, "python…`.
  If `error (error)` occurs:
    - Returns `{ error: `[${checker}]\nfailed to parse ${file}: ${error instanceof Error ? error.message…`.

*Source: [python.ts:237–262](../../../../../packages/vibestack/src/targets/python.ts#L237-L262)*

### `writeStrictPyrightConfig(root, ownerDir, dirs)`

*Takes `root` (`string`), `ownerDir` (`string`), and `dirs` (`readonly string[]`); returns `string`.*

- Calls `path.resolve(ownerDir)`.
- Calls `dirs.map((d) => path.resolve(absOwner, d))`.
- Calls `[path.resolve(absOwner, "src"), absOwner].filter((p) => fs.existsSync(p))`.
- Calls `fs.existsSync(path.join(absOwner, ".venv"))`.
- Sets the config to `{ include: absDirs, exclude: [...PY_IGNORE_DIRS].map((d) => path.resolve(absOwner, …`.
- Calls `path.join(cacheDirectory(root), `pyright-strict-${digest(absOwner).slice(0, 10)}.json`)`.
- Calls `writeWhole(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`)`.
- Returns the config path.

*Source: [python.ts:264–280](../../../../../packages/vibestack/src/targets/python.ts#L264-L280)*

### `pyprojectMentions(ownerDir, tool)`

*Takes `ownerDir` (`string`) and `tool` (`string`); returns `boolean`.*

- Calls `path.join(ownerDir, "pyproject.toml")`.
- Returns false if `!fs.existsSync(pyproj)`.
- Tries to delegates to `new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(fs.readFileSync…`; if that fails, returns false.

*Source: [python.ts:282–290](../../../../../packages/vibestack/src/targets/python.ts#L282-L290)*

### `resolvePythonTool(tool, ownerDir, root?)`

*Takes `tool` (`string`), `ownerDir` (`string`), and optional `root` (`string`); returns `ResolvedPyTool | undefined`.*

- Calls `executableInVenv(ownerDir, tool)`.
- Returns `{ exe: ownerVenv, prefix: [], viaUv: false }` if the owner venv exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, tool)`.
  - Returns `{ exe: rootVenv, prefix: [], viaUv: false }` if the root venv exists.
- Calls `onPath(tool)`.
- Returns `{ exe: onPathBin, prefix: [], viaUv: false }` if the on path bin exists.
- Calls `onPath("uv")`.
- When the uv bin exists:
  - Returns `{ exe: uvBin, prefix: ["run", "--no-sync", tool], viaUv: true }` if `fs.existsSync(path.join(ownerDir, ".venv"))`.
  - Returns `{ exe: uvBin, prefix: ["run", tool], viaUv: true }` if `fs.existsSync(path.join(ownerDir, "uv.lock"))` or `pyprojectMentions(ownerDir, tool)`.
- Returns nothing (`undefined`).

*Source: [python.ts:292–311](../../../../../packages/vibestack/src/targets/python.ts#L292-L311)*

### `resolvePythonInterpreter(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `ResolvedPyTool | undefined`.*

- Sets the direct to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns `{ exe: direct, prefix: [], viaUv: false }` if the direct exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Sets the root py to `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
  - Returns `{ exe: rootPy, prefix: [], viaUv: false }` if the root py exists.
- Sets the on path py to `onPath("python3") ?? onPath("python")`.
- Returns `{ exe: onPathPy, prefix: [], viaUv: false }` if the on path py exists.
- Calls `onPath("uv")`.
- Returns `{ exe: uvBin, prefix: ["run", "--no-sync", "python"], viaUv: true }` when the uv bin exists and `fs.existsSync(path.join(ownerDir, ".venv"))`, otherwise returns nothing (`undefined`).

*Source: [python.ts:313–327](../../../../../packages/vibestack/src/targets/python.ts#L313-L327)*

### `resolvePytestCommand(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `ResolvedPyTool | undefined`.*

- Calls `resolvePythonTool("pytest", ownerDir, root)`.
- Returns the direct if the direct exists.
- Sets the venv py to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns `{ exe: venvPy, prefix: ["-m", "pytest"], viaUv: false }` if the venv py exists.
- Calls `onPath("python3")`.
- Returns `{ exe: py3, prefix: ["-m", "pytest"], viaUv: false }` when the py3 exists, otherwise returns nothing (`undefined`).

*Source: [python.ts:329–337](../../../../../packages/vibestack/src/targets/python.ts#L329-L337)*

### `resolvePythonExecutable(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `string | undefined`.*

- Sets the own to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns the own if the own exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Sets the parent to `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
  - Returns the parent if the parent exists.
- Returns `onPath("python3") ?? onPath("python")`.

*Source: [python.ts:339–347](../../../../../packages/vibestack/src/targets/python.ts#L339-L347)*

### `buildPythonEnv(ownerDir, extra?, root?)`

*Takes `ownerDir` (`string`), optional `extra` (`Record<string, string>`), and optional `root` (`string`); returns `NodeJS.ProcessEnv`.*

- Sets the path parts to `[ownerDir]`.
- Calls `path.join(ownerDir, "src")`.
- If `fs.existsSync(srcDir)`, appends the source directory to the path parts.
- If `process.env.PYTHONPATH`, appends the process's environment pythonpath to the path parts.
- Sets the environment to `{ ...process.env, PYTHONPATH: pathParts.join(path.delimiter), PYTHONPYCACHEPREFIX: …`.
- Reads `delete env.PYTHONDONTWRITEBYTECODE`.
- Reads `delete env.PYTHONOPTIMIZE`.
- Returns the environment.

*Source: [python.ts:349–363](../../../../../packages/vibestack/src/targets/python.ts#L349-L363)*

### `runtimePycache()`

Delegates to `fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-python-"))`.

*Source: [python.ts:365–367](../../../../../packages/vibestack/src/targets/python.ts#L365-L367)*

### `probeResolvedVersion(tool, cwd, distPkg?)`

*Takes `tool` (`ResolvedPyTool | undefined`), `cwd` (`string`), and optional `distPkg` (`{ ownerDir: string; root?: string; name: string }`); asynchronously returns `Promise<string | undefined>`.*

- Returns nothing (`undefined`) if the tool is missing.
- When the dist package exists:
  - Sets the venv directory to `path.join(distPkg.ownerDir, ".venv")` when `tool.viaUv`, otherwise `path.dirname(path.dirname(tool.…`.
  - Sets the fast to whether `(tool.viaUv || fs.existsSync(path.join(venvDir, "pyvenv.cfg"))) ? readVenvDistVersi…`.
  - Returns the fast if the fast exists or the dist package's name is "crosshair-tool".
- Delegates to `probeToolVersion(tool.exe, [...tool.prefix, "--version"], cwd)`.

*Source: [python.ts:369–383](../../../../../packages/vibestack/src/targets/python.ts#L369-L383)*

### `binStamp(bin)`

*Takes `bin` (`string | undefined`); returns `string`.*

- Returns "" if the bin is missing.
- Tries to returns ``${bin}@${formatStamp(fs.statSync(bin, { bigint: true }))}``; if that fails, returns the bin.

*Source: [python.ts:388–395](../../../../../packages/vibestack/src/targets/python.ts#L388-L395)*

### `toolSignature(tool)`

*Takes `tool` (`ResolvedPyTool | undefined`); returns `string`.*

Returns tool ? `${binStamp(tool.exe)}\0${tool.prefix.join(" ")}` : ".

*Source: [python.ts:397–399](../../../../../packages/vibestack/src/targets/python.ts#L397-L399)*

### `resolvePipAuditBin(ownerDir, root?)`

*Takes `ownerDir` (`string`) and optional `root` (`string`); returns `string | undefined`.*

- Calls `executableInVenv(ownerDir, "pip-audit")`.
- Returns the owner venv if the owner venv exists.
- When the root exists and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, "pip-audit")`.
  - Returns the root venv if the root venv exists.
- Delegates to `onPath("pip-audit")`.

*Source: [python.ts:401–409](../../../../../packages/vibestack/src/targets/python.ts#L401-L409)*

### `fingerprintPython(ownerDir, root?, scope?)`

*Takes `ownerDir` (`string`), optional `root` (`string`), and optional `scope` (`PythonFingerprintScope`); asynchronously returns `Promise<TargetFingerprint>`.*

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
- Calls `[ ownerDir, root ?? "", typesMode ?? "", String(wantRuff), String(wantSemgrep), String(…`.
- Looks up the cache key in the fingerprint cache.
- Returns the cached if the cached exists.
- Calls `(async (): Promise<TargetFingerprint> => { const [pyVer, uvVer, pyrightVer, basedpyrigh…`.
- If the fingerprint cache's size is at least the maximum fingerprint cache (`MAX_FINGERPRINT_CACHE`), calls `fingerprintCache.clear()`.
- Saves the cache key in the fingerprint cache.
- Calls `pending.catch(() => fingerprintCache.delete(cacheKey))`.
- Returns the pending.

*Source: [python.ts:426–501](../../../../../packages/vibestack/src/targets/python.ts#L426-L501)*

### `DIRECT_REPLAY_SNIPPET`

*Returns `string`.*

Calls `[ "import sys", "from gen.test_replay import test_initial_invariants, replay_traces", "…`.

*Source: [python.ts:505–511](../../../../../packages/vibestack/src/targets/python.ts#L505-L511)*

### `runPythonReplayItems(items)`

*Takes `items` (`readonly ReplayItem[]`).*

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
- Calls ``${outcome.stdout}${outcome.stderr}${outcome.stopped ? `\n${outcome.stopped}` : ""}`.tr…`.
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

*Takes `req` (`ReplayRequest`) and optional `fingerprints` (`Map<string, string>`); asynchronously returns `Promise<PreparedReplay>`.*

- Calls `missingReplayEvidence(req)`.
- Returns `{ immediate: missing }` if the missing exists.
- Calls `path.join(req.ownerDir, "gen", "test_replay.py")`.
- Returns `{ immediate: { ok: false, summary: `no generated Python replay harness found at ${testFil…` if `!fs.existsSync(testFile)`.
- Calls `resolvePythonInterpreter(req.ownerDir, req.root)`.
- Returns `{ immediate: { ok: false, summary: "Python replay requires Python 3.12 or newer. Run uv s…` if the py cmd is missing.
- Calls `req.traces.map((trace) => wireJson({ spec: req.spec.name, trace }))`.
- Sets the trace content to ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)`.
- Awaits `fingerprintPython(req.ownerDir, req.root, {})`.
- Sets the gen inputs to `fingerprints?.get(req.ownerDir) ?? computePythonFingerprint(path.join(req.ownerDir,…`.
- If the gen inputs exists, saves the request's owner directory in the fingerprints.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
- Sets the kept to `genInputs ? await entry(req.root, "action", `py-replay:${relOwner}:${req.spec.name}…`.
- Sets the ok summary to ``generated Python agrees with Quint on ${req.traces.length} traces``.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, detail: "", cacheable: true } }` when the kept exists and `recall<boolean>(req.memory, kept)`, otherwise returns `traceContent`, `kept`, and `okSummary`.

*Source: [python.ts:557–589](../../../../../packages/vibestack/src/targets/python.ts#L557-L589)*

### `replayPythonBatch(reqs)`

*Takes `reqs` (`readonly ReplayRequest[]`); asynchronously returns `Promise<StageOutcome[]>`.*

Sets the fingerprints to whether `new Map<string, string>()`, then delegates to `runGroupedReplayBatch(reqs, (req) => preparePythonReplayItem(req, fingerprints), runPyt…`.

*Source: [python.ts:591–594](../../../../../packages/vibestack/src/targets/python.ts#L591-L594)*

### `replayPythonOwner(req)`

*Takes `req` (`ReplayRequest`); asynchronously returns `Promise<StageOutcome>`.*

Awaits `preparePythonReplayItem(req)`, returns the prep's immediate if `"immediate" in prep`, sets the key to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}``, and returns `new Promise<StageOutcome>((resolve) => { let queue = pythonReplayQueues.get(key); if (!qu…`.

*Source: [python.ts:596–618](../../../../../packages/vibestack/src/targets/python.ts#L596-L618)*

### `runToolStep(exe, args, cwd, env, signal?)`

*Takes `exe` (`string`), `args` (`string[]`), `cwd` (`string`), `env` (`NodeJS.ProcessEnv`), and optional `signal` (`AbortSignal`); asynchronously returns `Promise<{ ok: boolean; out: string; }>`.*

Awaits `exec(exe, args, cwd, env, undefined, signal)`, calls ``${r.stdout}${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()`, and returns whether `{ ok: r.status === 0 && !r.stopped, out }`.

*Source: [python.ts:620–630](../../../../../packages/vibestack/src/targets/python.ts#L620-L630)*

### `lookupPythonStageCache(root, stage, dirPrefix, format, ownerDir, mode, memory, fresh?, extraKey?, fpScope?, files?)`

*Takes `root` (`string`), `stage` (`"types" | "tests" | "action"`), `dirPrefix` (`string`), `format` (`string`), `ownerDir` (`string`), `mode` (`TestProfile`), `memory` (`TypecheckRequest["memory"]`), optional `fresh` (`boolean`), optional `extraKey` (`Record<string, string>`), optional `fpScope` (`PythonFingerprintScope`), and optional `files` (`PythonFiles`); asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint; }>`.*

- Sets the fp kind to "tests" when the stage is "tests", otherwise "types".
- Calls `computePythonFingerprint(ownerDir, fpKind, mode, files)`.
- Awaits `fingerprintPython(ownerDir, root, fpScope)`.
- Sets the kept to whether the fresh is missing and `inputs !== undefined ? await (stage === "tests" ? withTestsTools(false, (…`.
- Sets the hit to whether the kept exists and `recall<PythonStageCache>(memory, kept)`.
- Returns `{ kept, fp, ...(hit?.ok ? { cached: { ok: true, summary: hit.summary, detail: hit.detail,…`.

*Source: [python.ts:632–659](../../../../../packages/vibestack/src/targets/python.ts#L632-L659)*

### `installPythonTool(pkg, stage)`

*Takes `pkg` (`string`) and `stage` (`"types" | "tests" | "verify"`); returns `string`.*

Returns ``Run uv sync in the Python owner. If ${pkg} is undeclared, run uv add --dev ${pkg}. Then …`.

*Source: [python.ts:664–666](../../../../../packages/vibestack/src/targets/python.ts#L664-L666)*

### `missingPythonChecker(name, detail?)`

*Takes `name` (`string`) and optional `detail` (`string`); returns `{ failure: string; }`.*

Sets the package to "ruff" when the name is "ruff-format", otherwise the name, then returns `{ failure: `[${name}]\n${detail ? detail + "\n" : ""}${pkg} is unavailable. ${installPyth…`.

*Source: [python.ts:668–671](../../../../../packages/vibestack/src/targets/python.ts#L668-L671)*

### `auditPythonOwner(req, required)`

*Takes `req` (`TypecheckRequest`) and `required` (`boolean`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolvePipAuditBin(req.ownerDir, req.root)`.
- Returns `required ? { ok: false, summary: "pip-audit is required for Python advisory verification"…` if the audit is missing.
- Calls `resolvePythonExecutable(req.ownerDir, req.root)`.
- Sets the site to `venvSitePackagesDir(path.join(req.ownerDir, ".venv")) ?? venvSitePackagesDir(path.j…`.
- Returns `{ ok: false, summary: "pip-audit cannot locate the project environment. Run uv sync first…` if the required exists and the site is missing and the python is missing or `path.dirname(python)` is not `path.dirname(audit)`.
- Sets the arguments to `["--path", site]` when the site exists, otherwise `["--local"]`.
- Awaits `runToolStep(audit, args, req.ownerDir, buildPythonEnv(req.ownerDir, undefined, req.root…`.
- Sets the offline to whether the required is missing and the report's ok is missing and `!PIP_AUDIT_VULN_RE.test(report.out)` and `PIP_AUDIT_OFFLINE…`.
- Returns whether `{ ok: report.ok || offline, summary: `pip-audit ${report.ok ? "passed" : offline ? "skipp…`.

*Source: [python.ts:675–696](../../../../../packages/vibestack/src/targets/python.ts#L675-L696)*

### `typecheckPythonOwner(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

Returns nothing (`undefined`) if the request's owner stages types is "skip", runs `checkPythonSources(req)` and `req.owner.stages.audit === "skip" || req.owner.stages.verif…` concurrently, and returns the checks when the audit is missing, otherwise returns whether `{ ok: checks.ok && audit.ok, summary: `${checks.summary}, ${audit.summary}`, detail: [che…`.

*Source: [python.ts:698–711](../../../../../packages/vibestack/src/targets/python.ts#L698-L711)*

### `checkPythonSources(req)`

*Takes `req` (`TypecheckRequest`); asynchronously returns `Promise<StageOutcome>`.*

- Sets the types mode to the request's owner stages types.
- Calls `Boolean(req.frozen)`.
- Sets the skip lint to (req.owner.stages as { readonly lint?: string }).lint === "skip.
- Sets the skip format to req.owner.stages.format === "skip.
- Awaits `lookupPythonStageCache( req.root, "types", req.dirPrefix, "py-types-v9", req.ownerDir, …`.
- Returns the cached if the cached exists.
- Calls `buildPythonEnv(req.ownerDir, undefined, req.root)`.
- Calls `discoverPythonPackages(req.ownerDir)`.
- Sets the existing extra to `(names: readonly string[]) => names.filter((d) => fs.existsSync(path.join(req.owner…`.
- Sets the user code dirs to `[...new Set([...pkgDirs, ...existingExtra(["tests", "test"])])]`.
- Sets the pyright dirs to `[...new Set([...userCodeDirs, ...existingExtra(["gen"])])]`.
- Sets the ty dirs to `[...new Set([...userCodeDirs, ...existingExtra(["emulators", "gen"])])]`.
- Sets the semgrep dirs to `[...new Set([...userCodeDirs, ...existingExtra(["emulators"])])]`.
- Sets the ruff dirs to the user code dirs when `userCodeDirs.length`, otherwise the pyright dirs.
- Sets the run policy check to `async (): Promise<{ ran: string; failure?: string }> => { const policy = await lint…`.
- Sets the run type checker to `async (): Promise<{ ran?: string; failure?: string }> => { if (typesMode === "ty") …`.
- Sets the ruff tool to whether the skip lint is missing or the skip format is missing and `ruffDirs.length ? resolvePythonTool("ruff", req.owner…`.
- Sets the run ruff lint to `async (): Promise<{ ran?: string; failure?: string }> => { if (skipLint || !ruffDir…`.
- Sets the run ruff format to `async (): Promise<{ ran?: string; failure?: string }> => { if (skipFormat || !userC…`.
- Sets the run semgrep to `async (): Promise<{ ran?: string; failure?: string }> => { const semgrepBin = onPat…`.
- Sets the run uv lock check to `async (): Promise<{ ran?: string; failure?: string }> => { if (!frozen || !fs.exist…`.
- Runs `runPolicyCheck()` and `runTypeChecker()` and `runRuffLint()` and `runRuffFormat()` and `runSemgrep()` and `runUvLockCheck()` concurrently.
- Sets the ran to an empty list.
- Sets the failures to an empty list.
- Walks through each check in the checks:
  - If `check.ran`, appends its ran to the ran.
  - If `check.failure`, appends its failure to the failures.
- Sets the ok to whether the failures is empty.
- Sets the summary to ``Python static checks passed (${ran.join(", ")})`` when the ok exists, otherwise ``Python static checks fail…`.
- Calls `failures.join("\n\n")`.
- If the ok exists and the kept exists, calls `store(req.memory, kept, { ok, summary, detail } satisfies PythonStageCache)`.
- Returns whether `{ ok, summary, detail, cacheable: ok && !!kept }`.

*Source: [python.ts:713–896](../../../../../packages/vibestack/src/targets/python.ts#L713-L896)*

### `pytestCollectionPlugin(root)`

*Takes `root` (`string`); returns `string`.*

Returns `String.raw` import json, os, shlex, sys from pathlib import Path base = Path.cwd() root =…`.

*Source: [python.ts:898–937](../../../../../packages/vibestack/src/targets/python.ts#L898-L937)*

### `pytestCollection(dir, plugin, inputs)`

*Takes `dir` (`string`), `plugin` (`string`), and `inputs` (`readonly string[]`); returns `{ files: Set<string>; dropped: Set<string>; passed: Set<string>; cacheable: boolean; }`.*

- Sets the files to whether `new Set<string>()`.
- Sets the dropped to whether `new Set<string>()`.
- Sets the passed to whether `new Set<string>()`.
- Sets the known to `new Set(inputs.filter((file) => !isPythonDriverOrExploreFile(file)))`.
- Sets the cacheable to true.
- Walks through each file in `fs.readdirSync(dir)`:
  - When the file starts with plugin + "." or the file does not end with ".json":
    - Calls `JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))`.
    - Throws an error ("Invalid pytest collection report") if `!isRecord(record)` or the record's config is not a string or the record's volatile is not a boolean or `!Array.isArray(record.passed)` or `!Array.i…`.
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

*Takes `req` (`TestRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- Returns nothing (`undefined`) if the request's owner stages tests is "skip".
- Calls `collectOwnerFiles(req.ownerDir, req.root)`.
- Sets the all files to the inputs' files.
- Calls `allFiles.filter((rel) => isPythonTestFile(rel))`.
- Calls `path.join(req.ownerDir, "gen", "test_properties.py")`.
- Sets the has gen props to whether the request's owner faces hypothesis is not false and `fs.existsSync(genPropsPath)`.
- Returns `{ ok: true, summary: "no Python test files found", cacheable: inputs.cacheable }` if the test files' length is missing and the has gen props is missing.
- Calls `resolvePytestCommand(req.ownerDir, req.root)`.
- Returns `{ ok: false, summary: "pytest is unavailable", detail: installPythonTool("pytest", "tests…` if the cmd is missing.
- Sets the total files to `testFiles.length + (hasGenProps ? 1 : 0)`.
- Calls `Math.min(totalFiles, req.maxWorkers && req.maxWorkers > 0 ? req.maxWorkers : os.availab…`.
- Sets the xdist to whether the workers exceeds 1 and `hasPytestXdist(req.ownerDir, req.root)`.
- Awaits `lookupPythonStageCache( req.root, "tests", req.dirPrefix, "py-tests-v7", req.ownerDir, …`.
- Returns the cached if the cached exists.
- Calls `runtimePycache()`.
- Sets the plugin to ``vibestack_collection_${digest(bytecode.path).slice(0, 16)}``.
- Calls `fs.writeFileSync(path.join(bytecode.path, `${plugin}.py`), pytestCollectionPlugin(req.r…`.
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
- Calls `allFiles.filter((file) => /^tests?\/.*\.py$/.test(file) && isPythonDriverOrExploreFile(…`.
- Calls `path.join(bytecode.path, "pytest.xml")`.
- Sets the arguments to `[ ...cmd.prefix, "-p", plugin, "-q", "--no-header", ...xdistArgs, "--ignore=gen/tes…`.
- Awaits `runToolStep(cmd.exe, args, req.ownerDir, env, req.memory.actionSignal)`.
- Returns `{ ok: false, summary: "pytest is unavailable", detail: `${r.out}\n${installPythonTool("py…` if the r's ok is missing and `cmd.viaUv ? MISSING_PYTHON_TOOL.test(r.out) : /No module named pytest\s*$/.test(r.out)`.
- Sets the cacheable to false.
- When `r.ok`:
  - Calls `pytestCollection(bytecode.path, plugin, allFiles)`.
  - Updates the cacheable to whether `inputs.cacheable` and `collection.cacheable`.
  - Sets the cases to `parseJunitXml(fs.readFileSync(reportPath, "utf8"))` when `fs.existsSync(reportPath)`, otherwise an empty list.
  - Sets the executed to `collection.passed.size > 0 && cases.some((item) => item.status === "passed")`.
  - Calls `collection.passed.has("gen/test_properties.py")`.
  - When `cases.some((item) => item.status === "failed")` or the executed is missing or the has gen props exists and the generated is missing or `(testFiles.length && !testFiles.some((file) =…`:
    - Sets the missing to "tests" when the executed is missing, otherwise whether the has gen props exists and `!generated ? "generated properties" : "project…`.
    - Returns `{ ok: false, summary: `pytest did not confirm passing ${missing}`, detail: `Check PYTEST_…`.
  - Walks through each file in the test files:
    - When `!(collection.files.has(file))`:
      - Calls `fs.readFileSync(path.join(req.ownerDir, file), "utf8").split(/\r?\n/)`.
      - If `scanPythonTestDefs(lines).some((test) => !test.inactive)`, calls `collection.dropped.add(file)`.
  - Returns `{ ok: false, summary: "pytest omitted tests from the full run", detail: `Remove filters f…` if `collection.dropped.size`.
- Sets the summary to whether `r.ok ? `Python tests passed (${totalFiles} test target${totalFiles` is `1 ? "" : "s"…`.
- If the cacheable exists and the kept exists, calls `store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache)`.
- Returns `{ ok: r.ok, summary, detail: r.out, cacheable }`.

*Source: [python.ts:962–1062](../../../../../packages/vibestack/src/targets/python.ts#L962-L1062)*

### `verifyPythonOwner(req)`

*Takes `req` (`VerifyRequest`); asynchronously returns `Promise<StageOutcome | undefined>`.*

- If the request's owner stages verify is "audit", delegates to `auditPythonOwner(req, true)`.
- Returns nothing (`undefined`) if the request's owner stages verify is not "crosshair".
- Calls `discoverPythonPackages(req.ownerDir)`.
- Returns `{ ok: false, summary: "no Python sources for CrossHair verification. Add a contracted fun…` if the verify dirs' length is missing.
- Calls `resolvePythonTool("crosshair", req.ownerDir, req.root)`.
- Returns `{ ok: false, summary: "CrossHair is unavailable", detail: installPythonTool("crosshair-to…` if the crosshair tool is missing.
- Sets the source to `path.resolve(req.ownerDir, "src") + path.sep`.
- Sets the sources to nothing (`undefined`).
- Tries to updates the sources to `req.srcFiles ?? (fs.existsSync(src) ? readSrc(req.root) : […`; if that fails, returns `{ ok: false, summary: "Cannot translate Python contracts for CrossHair", detail: error in…`.
- Calls `sources.flatMap(({ file, code, python }) => python && path.resolve(req.root, file).star…`.
- Sets the snapshot to `new Set(contracts.map(({ file }) => file))`.
- Sets the drift to `(): StageOutcome | undefined => { const changed = (file: string) => ({ ok: false, s…`.
- Sets the checker directory to `path.join(req.ownerDir, ".venv")` when `crosshairTool.viaUv`, otherwise `path.dirname(path.dirname(…`.
- Calls `readVenvDistVersion(checkerDir, "crosshair-tool")`.
- Calls `readVenvDistVersion(checkerDir, "z3-solver")`.
- Calls `Boolean(checker && solver)`.
- Awaits `lookupPythonStageCache( req.root, "action", `py-verify:${req.dirPrefix}`, "py-verify-cr…`.
- Sets the outcome to `drift() ?? cached`.
- Returns the outcome if the outcome exists.
- Calls `runtimePycache()`.
- Sets the locations to whether `new Map<string, string>()`.
- Sets the expected to whether `new Set<string>()`.
- Calls `fs.realpathSync(bytecode.path)`.
- For each `{ file, python }` in `contracts`:
  - Calls `path.join(scratch, `vibestack_contract_${digest(file).slice(0, 16)}.py`)`.
  - Calls `fs.writeFileSync(target, python.crosshair)`.
  - Appends the target to the verify dirs.
  - For each `[line, origin, post]` in `python.clauses`:
    - Sets the key to ``${target}:${line}``.
    - Updates `Stores `key` → ``${file}:${origin}`` in `locations``.
    - If the post exists, adds the key to the expected.
- Awaits `runToolStep( crosshairTool.exe, [...crosshairTool.prefix, "check", "--report_all", ...v…`.
- Returns `{ ok: false, summary: "CrossHair is unavailable", detail: `${r.out}\n${installPythonTool(…` if the r's ok is missing and `crosshairTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`.
- Calls `drift()`.
- Returns the changed if the changed exists.
- Sets the confirmed to 0.
- Calls `r.out.split(/\r?\n/).filter(Boolean).map((line) => { const match = /^(.+:\d+): (.*)$/.e…`.
- Sets the ok to whether `r.ok` and the confirmed exceeds 0 and the confirmed is the reports' length and the expected's size is 0.
- Walks through each key in the expected:
  - Appends ``${locations.get(key)}: CrossHair did not confirm this #@ e…` to the reports.
- If the ok is missing and the confirmed is missing and `r.ok` and the expected's size is missing, appends Add a #@ ensures clause before the first statement of a pu… to the reports.
- Calls `reports.join("\n")`.
- Sets the summary to whether `ok ? `CrossHair confirmed ${confirmed} contract condition${confirmed` is `1 ? "" : "…`.
- If the ok exists and the kept exists, calls `store(req.memory, kept, { ok: true, summary, detail } satisfies PythonStageCache)`.
- Returns whether `{ ok, summary, detail, cacheable: ok && !!kept, }`.

*Source: [python.ts:1064–1184](../../../../../packages/vibestack/src/targets/python.ts#L1064-L1184)*

### `pythonTarget`

*Returns `TargetBackend`.*

Sets the python target to `{ id: "python", label: "Python", mode: "native-core", extensions: PY_EXTENSIONS, ma…`.

*Source: [python.ts:1186–1203](../../../../../packages/vibestack/src/targets/python.ts#L1186-L1203)*
