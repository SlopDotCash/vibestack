# python.ts

*Source: [packages/vibestack/src/targets/python.ts](../../../../../packages/vibestack/src/targets/python.ts) · TypeScript · rev `1d5b95dd567d`*

## Types & Contracts

- **`PythonStageCache`** *(interface)* — readonly `ok: boolean`, readonly `summary: string`, readonly `detail: string` · [python.ts:42–46](../../../../../packages/vibestack/src/targets/python.ts#L42-L46)
- **`ResolvedPyTool`** *(interface)* — readonly `exe: string`, readonly `prefix: string[]`, readonly `viaUv: boolean` · [python.ts:48–52](../../../../../packages/vibestack/src/targets/python.ts#L48-L52)
- **`PythonFiles`** *(interface)* — `files: string[]`, `cacheable: boolean` · [python.ts:58–61](../../../../../packages/vibestack/src/targets/python.ts#L58-L61)
- **`PythonFingerprintScope`** *(interface)* — readonly `types?: string`, readonly `lint?: boolean`, readonly `format?: boolean`, readonly `semgrep?: boolean`, readonly `verify?: string` · [python.ts:411–417](../../../../../packages/vibestack/src/targets/python.ts#L411-L417)

## Behavior

### `wireJson(value)`

*Returns `string`.*

Returns the result of `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

*Source: [python.ts:54–56](../../../../../packages/vibestack/src/targets/python.ts#L54-L56)*

### `walkPythonFiles(dir, relBase, out)`

*Takes `dir: string`, `relBase: string`, `out: PythonFiles`.*

- Computes `entries` as `undefined`.
- **Tries the following:**
  - Updates `entries = fs.readdirSync(dir, { withFileTypes: true })`.
  **On failure:**
    - Updates `out.cacheable = false`.
    - Returns.
- Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
- **For const item of entries:**
  - If `PY_IGNORE_SET` already contains `item.name`, reads `continue;`.
  - Computes `rel` as `relBase ? `${relBase}/${item.name}` : item.name`.
  - **If** `item.isDirectory()`:
    - If `!item.name.startsWith(".")`, calls `walkPythonFiles(path.join(dir, item.name), rel, out)`.
  - **Otherwise:**
    - **If** `item.isSymbolicLink()`:
      - Calls `fs.statSync(path.join(dir, item.name), { throwIfNoEntry: false })` (as `target`).
      - If `isPythonInput(item.name)` or `target?.isDirectory()`, updates `out.cacheable = false`.
      - If `isPythonInput(item.name)` and `target?.isFile()`, calls `out.files.push(rel)`.
    - **Otherwise:**
      - If `item.isFile()` and `isPythonInput(item.name)`, calls `out.files.push(rel)`.

*Source: [python.ts:63–83](../../../../../packages/vibestack/src/targets/python.ts#L63-L83)*

### `collectOwnerFiles(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `PythonFiles`.*

- Computes `files` as `[]`.
- If `root`, calls `files.push(...inheritedPytestFiles(root, ownerDir).map((file) => path.relative(ownerDir…`.
- **For const name of [...PY_MANIFESTS, ...PY_LOCKFILES, ...PY_CONFIG_F…:**
  - If `fs.existsSync(path.join(ownerDir, name))`, calls `files.push(name)`.
- Computes `out` as `{ files, cacheable: !fs.lstatSync(ownerDir, { throwIfNoEntry: false })?.isSymbolicL…`.
- Calls `walkPythonFiles(ownerDir, "", out)`.
- Returns `{ files: [...new Set(files)].sort(), cacheable: out.cacheable }`.

*Source: [python.ts:85–94](../../../../../packages/vibestack/src/targets/python.ts#L85-L94)*

### `isPythonTestFile(relPosixPath)`

*Takes `relPosixPath: string`; returns `boolean`.*

Returns `false` if `relPosixPath.startsWith("gen/")` or `isPythonDriverOrExploreFile(relPosixPath)`, then returns the result of `/(?:^|\/)(?:test_[^/]+\.py|[^/]+_test\.py)$/.test(relPosixPath)`.

*Source: [python.ts:96–99](../../../../../packages/vibestack/src/targets/python.ts#L96-L99)*

### `isPythonDriverOrExploreFile(relPosixPath)`

*Takes `relPosixPath: string`; returns `boolean`.*

Returns `/(?:^|\/)(?:tests?\/drivers\/|driver_[^/]+\.py$)/.test(relPosixPath) || /^tests?\/bombadi…`.

*Source: [python.ts:101–103](../../../../../packages/vibestack/src/targets/python.ts#L101-L103)*

### `computePythonFingerprint(ownerDir, kind, mode, knownFiles?)`

*Takes `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: string`, `knownFiles: PythonFiles`; returns `string | undefined`.*

- Returns `undefined` if `!fs.existsSync(ownerDir)`.
- Computes `inputs` as `knownFiles ?? collectOwnerFiles(ownerDir)`.
- Returns `undefined` if `inputs.cacheable` is missing or false.
- Computes `files` as `inputs.files`.
- **If** `kind` is "driver":
  - Updates `files = files.filter((rel) => !isPythonTestFile(rel))`.
- **Otherwise:**
  - If `kind` is "tests", updates `files = files.filter((rel) => !isPythonDriverOrExploreFile(rel))`.
- Computes `parts` as `[`python-inputs-v6:${kind}:${mode}`, targetEnvironment("python", kind === "tests")]`.
- **For const rel of files:**
  - Calls `path.join(ownerDir, rel)` (as `abs`).
  - Calls `parts.push(`${rel}:${fileDigestIfExists(abs)}`)`.
- Returns the result of `digest(parts.join("\n"))`.

*Source: [python.ts:105–121](../../../../../packages/vibestack/src/targets/python.ts#L105-L121)*

### `collectPythonStamps(root, ownerDir, clock?)`

*Takes `root: string`, `ownerDir: string`, `clock: { maxCtimeMs: number }`; returns `readonly [string, string][]`.*

- Computes `out` as `[]`.
- **For const rel of collectOwnerFiles(ownerDir, root).files:**
  - Calls `path.join(ownerDir, rel)` (as `abs`).
  - **Tries the following:**
    - Calls `fs.statSync(abs, { bigint: true })` (as `stat`).
    - **If** `clock` and `!rel.startsWith("gen/")`:
      - Calls `Number(stat.ctimeNs / 1_000_000n)` (as `ctimeMs`).
      - If `ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = ctimeMs`.
    - Calls `out.push([path.relative(root, abs).replaceAll(path.sep, "/"), formatStamp(stat)])`.
    **On failure:**
      - Reads `continue;`.
- Returns `out`.

*Source: [python.ts:123–139](../../../../../packages/vibestack/src/targets/python.ts#L123-L139)*

### `executableInVenv(baseDir, tool)`

*Takes `baseDir: string`, `tool: string`; returns `string | undefined`.*

- Computes `binDir` as `process.platform === "win32" ? "Scripts" : "bin"`.
- Calls `path.join(baseDir, ".venv", binDir, `${tool}${EXE_SUFFIX}`)` (as `candidate`).
- **Tries the following:**
  - Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
  - Returns `candidate`.
  **On failure:**
    - Returns `undefined`.

*Source: [python.ts:141–150](../../../../../packages/vibestack/src/targets/python.ts#L141-L150)*

### `venvSitePackagesDir(venvDir)`

*Takes `venvDir: string`; returns `string | undefined`.*

- **If** `process.platform` is "win32":
  - Calls `path.join(venvDir, "Lib", "site-packages")` (as `winDir`).
  - Returns `fs.existsSync(winDir) ? winDir : undefined`.
- Calls `path.join(venvDir, "lib")` (as `libDir`).
- Returns `undefined` if `!fs.existsSync(libDir)`.
- **Tries the following:**
  - **For const item of fs.readdirSync(libDir, { withFileTypes: true }):**
    - **If** `item.isDirectory()` and `item.name.startsWith("python")`:
      - Calls `path.join(libDir, item.name, "site-packages")` (as `sp`).
      - Returns `sp` if `fs.existsSync(sp)`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined`.

*Source: [python.ts:152–170](../../../../../packages/vibestack/src/targets/python.ts#L152-L170)*

### `readVenvDistVersion(venvDir, pkgName)`

*Takes `venvDir: string`, `pkgName: string`; returns `string | undefined`.*

- Calls `venvSitePackagesDir(venvDir)` (as `sp`).
- Returns `undefined` if `sp` is missing or false.
- Calls `pkgName.toLowerCase().replaceAll("-", "_")` (as `norm`).
- **Tries the following:**
  - **For const item of fs.readdirSync(sp):**
    - If `!item.endsWith(".dist-info")`, reads `continue;`.
    - Calls `item.toLowerCase()` (as `lower`).
    - If `!lower.startsWith(`${norm}-`)`, reads `continue;`.
    - Calls `path.join(sp, item, "METADATA")` (as `meta`).
    - If `!fs.existsSync(meta)`, reads `continue;`.
    - Calls `/^Version:\s*(.+)$/m.exec(fs.readFileSync(meta, "utf8"))` (as `match`).
    - Returns ``${pkgName} ${match[1]!.trim()}`` if `match`.
  **On failure:**
    - Returns `undefined`.
- Returns `undefined`.

*Source: [python.ts:172–190](../../../../../packages/vibestack/src/targets/python.ts#L172-L190)*

### `hasPytestXdist(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `boolean`.*

- **For const base of [ownerDir, ...(root && path.resolve(root) !== pat…:**
  - Calls `venvSitePackagesDir(path.join(base, ".venv"))` (as `sp`).
  - Returns `true` if `sp` and `fs.existsSync(path.join(sp, "xdist"))`.
- Returns `false`.

*Source: [python.ts:192–198](../../../../../packages/vibestack/src/targets/python.ts#L192-L198)*

### `discoverPythonPackages(ownerDir)`

*Takes `ownerDir: string`; returns `string[]`.*

- Computes `pkgs` as `[]`.
- If `fs.existsSync(path.join(ownerDir, "src"))`, calls `pkgs.push("src")`.
- **Tries the following:**
  - **For const item of fs.readdirSync(ownerDir, { withFileTypes: true })…:**
    - If `item.isFile()` and `item.name.endsWith(".py")` and `!isPythonTestFile(item.name)` and `item.name` is not "conftest.py", calls `pkgs.push(`./${item.name}`)`.
    - If `!item.isDirectory()` or `PY_IGNORE_SET` already contains `item.name` or `item.name.startsWith(".")`, reads `continue;`.
    - If `item.name` is "src" or `item.name` is "gen" or `item.name` is "tests" or `item.name` is "test" or `item.name` is "emulators" or `item.name` is `"…`, reads `continue;`.
    - If `fs.existsSync(path.join(ownerDir, item.name, "__init__.py"))`, calls `pkgs.push(item.name)`.
  **On failure:**
    - Returns `pkgs`.
- Returns `pkgs`.

*Source: [python.ts:200–216](../../../../../packages/vibestack/src/targets/python.ts#L200-L216)*

### `pyrightTomlConfig(text, checker)`

*Takes `text: string`, `checker: "pyright" | "basedpyright"`; returns `Record<string, unknown> | undefined`.*

Calls `parseToml(text)` (as `{ tool }`), returns `undefined` if `!isRecord(tool)`, computes `section` as `tool[checker] ?? tool.pyright`, and returns `isRecord(section) ? section : undefined`.

*Source: [python.ts:218–223](../../../../../packages/vibestack/src/targets/python.ts#L218-L223)*

### `omittedPythonInput(ownerDir, include, exclude)`

*Takes `ownerDir: string`, `include: readonly unknown[] | undefined`, `exclude: readonly unknown[]`; returns `string | undefined`.*

- Computes `inputs` as `{ files: [], cacheable: true }`.
- **For const dir of ["gen", "src", "tests", "test"]:**
  - Calls `walkPythonFiles(path.join(ownerDir, dir), dir, inputs)`.
- Computes `matches` as `(file: string, pattern: unknown): boolean => { if (typeof pattern !== "string") ret…`.
- Returns the result of `inputs.files.find((file) => /\.pyi?$/.test(file) && (exclude.some((glob) => matches(fil…`.

*Source: [python.ts:225–235](../../../../../packages/vibestack/src/targets/python.ts#L225-L235)*

### `readPyrightConfig(ownerDir, checker)`

*Takes `ownerDir: string`, `checker: "pyright" | "basedpyright"`; returns `{ error?: string; interpreter?: string; } | undefined`.*

- Calls `fs.existsSync(path.join(ownerDir, "pyrightconfig.json"))` (as `json`).
- Computes `file` as `json ? "pyrightconfig.json" : "pyproject.toml"`.
- Calls `path.join(ownerDir, file)` (as `abs`).
- Returns `undefined` if `!fs.existsSync(abs)`.
- **Tries the following:**
  - Calls `fs.readFileSync(abs, "utf8")` (as `text`).
  - Computes `config` as `json ? JSON.parse(text) as Record<string, unknown> : pyrightTomlConfig(text, checke…`.
  - Returns `undefined` if `config` is missing.
  - Computes `mode` as `config.typeCheckingMode`.
  - Returns `{ error: `[${checker}]\n${file} must set typeCheckingMode to "strict" (got ${mode ? JSON.…` if `mode` is not "strict" and `!(checker === "basedpyright" && mode === "all")`.
  - Computes `include` as `Array.isArray(config.include) ? config.include : undefined`.
  - Calls `[config.ignore, config.exclude].flatMap((value) => Array.isArray(value) ? value : [])` (as `exclude`).
  - Returns `{ error: `[${checker}]\n${file} must not ignore or exclude gen/. Restore generated module…` if `exclude.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen\/?$/.test(entry.trim().replaceAll("\\", "/")))`.
  - Calls `omittedPythonInput(ownerDir, include, exclude)` (as `omitted`).
  - Returns `{ error: `[${checker}]\n${file} leaves ${omitted} unchecked. Include ${omitted.split("/")…` if `omitted`.
  - Returns `{}` if `config.venv` or `config.venvPath` or `config.pythonPath` or `config.extends`.
  - Returns `{ interpreter: executableInVenv(ownerDir, "python") ?? executableInVenv(ownerDir, "python…`.
  **If `error (error)` occurs:**
    - Returns `{ error: `[${checker}]\nfailed to parse ${file}: ${error instanceof Error ? error.message…`.

*Source: [python.ts:237–262](../../../../../packages/vibestack/src/targets/python.ts#L237-L262)*

### `writeStrictPyrightConfig(root, ownerDir, dirs)`

*Takes `root: string`, `ownerDir: string`, `dirs: readonly string[]`; returns `string`.*

- Calls `path.resolve(ownerDir)` (as `absOwner`).
- Calls `dirs.map((d) => path.resolve(absOwner, d))` (as `absDirs`).
- Calls `[path.resolve(absOwner, "src"), absOwner].filter((p) => fs.existsSync(p))` (as `extraPaths`).
- Calls `fs.existsSync(path.join(absOwner, ".venv"))` (as `hasVenv`).
- Computes `cfg` as `{ include: absDirs, exclude: [...PY_IGNORE_DIRS].map((d) => path.resolve(absOwner, …`.
- Calls `path.join(cacheDirectory(root), `pyright-strict-${digest(absOwner).slice(0, 10)}.json`)` (as `cfgPath`).
- Calls `writeWhole(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`)`.
- Returns `cfgPath`.

*Source: [python.ts:264–280](../../../../../packages/vibestack/src/targets/python.ts#L264-L280)*

### `pyprojectMentions(ownerDir, tool)`

*Takes `ownerDir: string`, `tool: string`; returns `boolean`.*

- Calls `path.join(ownerDir, "pyproject.toml")` (as `pyproj`).
- Returns `false` if `!fs.existsSync(pyproj)`.
- Tries to returns the result of `new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(fs.readFileSync…`; if that fails, returns `false`.

*Source: [python.ts:282–290](../../../../../packages/vibestack/src/targets/python.ts#L282-L290)*

### `resolvePythonTool(tool, ownerDir, root?)`

*Takes `tool: string`, `ownerDir: string`, `root: string`; returns `ResolvedPyTool | undefined`.*

- Calls `executableInVenv(ownerDir, tool)` (as `ownerVenv`).
- Returns `{ exe: ownerVenv, prefix: [], viaUv: false }` if `ownerVenv`.
- **If** `root` and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, tool)` (as `rootVenv`).
  - Returns `{ exe: rootVenv, prefix: [], viaUv: false }` if `rootVenv`.
- Calls `onPath(tool)` (as `onPathBin`).
- Returns `{ exe: onPathBin, prefix: [], viaUv: false }` if `onPathBin`.
- Calls `onPath("uv")` (as `uvBin`).
- **If** `uvBin`:
  - Returns `{ exe: uvBin, prefix: ["run", "--no-sync", tool], viaUv: true }` if `fs.existsSync(path.join(ownerDir, ".venv"))`.
  - Returns `{ exe: uvBin, prefix: ["run", tool], viaUv: true }` if `fs.existsSync(path.join(ownerDir, "uv.lock"))` or `pyprojectMentions(ownerDir, tool)`.
- Returns `undefined`.

*Source: [python.ts:292–311](../../../../../packages/vibestack/src/targets/python.ts#L292-L311)*

### `resolvePythonInterpreter(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `ResolvedPyTool | undefined`.*

- Computes `direct` as `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns `{ exe: direct, prefix: [], viaUv: false }` if `direct`.
- **If** `root` and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Computes `rootPy` as `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
  - Returns `{ exe: rootPy, prefix: [], viaUv: false }` if `rootPy`.
- Computes `onPathPy` as `onPath("python3") ?? onPath("python")`.
- Returns `{ exe: onPathPy, prefix: [], viaUv: false }` if `onPathPy`.
- Calls `onPath("uv")` (as `uvBin`).
- Returns `{ exe: uvBin, prefix: ["run", "--no-sync", "python"], viaUv: true }` if `uvBin` and `fs.existsSync(path.join(ownerDir, ".venv"))`.
- Returns `undefined`.

*Source: [python.ts:313–327](../../../../../packages/vibestack/src/targets/python.ts#L313-L327)*

### `resolvePytestCommand(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `ResolvedPyTool | undefined`.*

- Calls `resolvePythonTool("pytest", ownerDir, root)` (as `direct`).
- Returns `direct` if `direct`.
- Computes `venvPy` as `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns `{ exe: venvPy, prefix: ["-m", "pytest"], viaUv: false }` if `venvPy`.
- Calls `onPath("python3")` (as `py3`).
- Returns `{ exe: py3, prefix: ["-m", "pytest"], viaUv: false }` if `py3`.
- Returns `undefined`.

*Source: [python.ts:329–337](../../../../../packages/vibestack/src/targets/python.ts#L329-L337)*

### `resolvePythonExecutable(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `string | undefined`.*

- Computes `own` as `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
- Returns `own` if `own`.
- **If** `root` and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Computes `parent` as `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
  - Returns `parent` if `parent`.
- Returns `onPath("python3") ?? onPath("python")`.

*Source: [python.ts:339–347](../../../../../packages/vibestack/src/targets/python.ts#L339-L347)*

### `buildPythonEnv(ownerDir, extra?, root?)`

*Takes `ownerDir: string`, `extra: Record<string, string>`, `root: string`; returns `NodeJS.ProcessEnv`.*

- Computes `pathParts` as `[ownerDir]`.
- Calls `path.join(ownerDir, "src")` (as `srcDir`).
- If `fs.existsSync(srcDir)`, calls `pathParts.push(srcDir)`.
- If `process.env.PYTHONPATH`, calls `pathParts.push(process.env.PYTHONPATH)`.
- Computes `env` as `{ ...process.env, PYTHONPATH: pathParts.join(path.delimiter), PYTHONPYCACHEPREFIX: …`.
- Reads `delete env.PYTHONDONTWRITEBYTECODE`.
- Reads `delete env.PYTHONOPTIMIZE`.
- Returns `env`.

*Source: [python.ts:349–363](../../../../../packages/vibestack/src/targets/python.ts#L349-L363)*

### `runtimePycache()`

Returns the result of `fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-python-"))`.

*Source: [python.ts:365–367](../../../../../packages/vibestack/src/targets/python.ts#L365-L367)*

### `probeResolvedVersion(tool, cwd, distPkg?)`

*Takes `tool: ResolvedPyTool | undefined`, `cwd: string`, `distPkg: { ownerDir: string; root?: string; name: string…`; asynchronously returns `Promise<string | undefined>`.*

- Returns `undefined` if `tool` is missing or false.
- **If** `distPkg`:
  - Computes `venvDir` as `tool.viaUv ? path.join(distPkg.ownerDir, ".venv") : path.dirname(path.dirname(tool.…`.
  - Computes `fast` as `(tool.viaUv || fs.existsSync(path.join(venvDir, "pyvenv.cfg"))) ? readVenvDistVersi…`.
  - Returns `fast` if `fast` or `distPkg.name` is "crosshair-tool".
- Returns the result of `probeToolVersion(tool.exe, [...tool.prefix, "--version"], cwd)`.

*Source: [python.ts:369–383](../../../../../packages/vibestack/src/targets/python.ts#L369-L383)*

### `binStamp(bin)`

*Takes `bin: string | undefined`; returns `string`.*

- Returns `""` if `bin` is missing or false.
- Tries to returns ``${bin}@${formatStamp(fs.statSync(bin, { bigint: true }))}``; if that fails, returns `bin`.

*Source: [python.ts:388–395](../../../../../packages/vibestack/src/targets/python.ts#L388-L395)*

### `toolSignature(tool)`

*Takes `tool: ResolvedPyTool | undefined`; returns `string`.*

Returns `tool ? `${binStamp(tool.exe)}\0${tool.prefix.join(" ")}` : ""`.

*Source: [python.ts:397–399](../../../../../packages/vibestack/src/targets/python.ts#L397-L399)*

### `resolvePipAuditBin(ownerDir, root?)`

*Takes `ownerDir: string`, `root: string`; returns `string | undefined`.*

- Calls `executableInVenv(ownerDir, "pip-audit")` (as `ownerVenv`).
- Returns `ownerVenv` if `ownerVenv`.
- **If** `root` and `path.resolve(root)` is not `path.resolve(ownerDir)`:
  - Calls `executableInVenv(root, "pip-audit")` (as `rootVenv`).
  - Returns `rootVenv` if `rootVenv`.
- Returns the result of `onPath("pip-audit")`.

*Source: [python.ts:401–409](../../../../../packages/vibestack/src/targets/python.ts#L401-L409)*

### `fingerprintPython(ownerDir, root?, scope)`

*Takes `ownerDir: string`, `root: string`, `scope: PythonFingerprintScope`; asynchronously returns `Promise<TargetFingerprint>`.*

- Computes `cwd` as `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
- Calls `resolvePythonExecutable(ownerDir, root)` (as `pyBin`).
- Calls `onPath("uv")` (as `uvBin`).
- Computes `typesMode` as `scope.types`.
- Computes `wantPyright` as `typesMode === "pyright" || typesMode === "auto"`.
- Computes `wantBasedPyright` as `typesMode === "basedpyright"`.
- Computes `wantTy` as `typesMode === "ty"`.
- Computes `wantMypy` as `typesMode === "mypy"`.
- Calls `Boolean(scope.lint || scope.format)` (as `wantRuff`).
- Computes `wantSemgrep` as `Boolean(scope.semgrep) && fs.existsSync(path.join(ownerDir, "gen", "_vibestack.semg…`.
- Computes `wantCrosshair` as `scope.verify === "crosshair"`.
- Computes `pyrightTool` as `wantPyright ? resolvePythonTool("pyright", ownerDir, root) : undefined`.
- Computes `basedpyrightTool` as `wantBasedPyright ? resolvePythonTool("basedpyright", ownerDir, root) : undefined`.
- Computes `tyTool` as `wantTy ? resolvePythonTool("ty", ownerDir, root) : undefined`.
- Computes `mypyTool` as `wantMypy ? resolvePythonTool("mypy", ownerDir, root) : undefined`.
- Computes `ruffTool` as `wantRuff ? resolvePythonTool("ruff", ownerDir, root) : undefined`.
- Computes `semgrepBin` as `wantSemgrep ? onPath("semgrep") : undefined`.
- Computes `crosshairTool` as `wantCrosshair ? resolvePythonTool("crosshair", ownerDir, root) : undefined`.
- Calls `[ ownerDir, root ?? "", typesMode ?? "", String(wantRuff), String(wantSemgrep), String(…` (as `cacheKey`).
- Calls `fingerprintCache.get(cacheKey)` (as `cached`).
- Returns `cached` if `cached`.
- Calls `(async (): Promise<TargetFingerprint> => { const [pyVer, uvVer, pyrightVer, basedpyrigh…` (as `pending`).
- If `fingerprintCache.size` is at least `MAX_FINGERPRINT_CACHE`, calls `fingerprintCache.clear()`.
- Saves `cacheKey` in `fingerprintCache`.
- Calls `pending.catch(() => fingerprintCache.delete(cacheKey))`.
- Returns `pending`.

*Source: [python.ts:426–501](../../../../../packages/vibestack/src/targets/python.ts#L426-L501)*

### `DIRECT_REPLAY_SNIPPET`

*Returns `string`.*

Calls `[ "import sys", "from gen.test_replay import test_initial_invariants, replay_traces", "…` (as `DIRECT_REPLAY_SNIPPET`).

*Source: [python.ts:505–511](../../../../../packages/vibestack/src/targets/python.ts#L505-L511)*

### `runPythonReplayItems(items)`

*Takes `items: readonly ReplayItem[]`.*

- Returns if `items` is empty.
- Computes `first` as `items[0]!.req`.
- Calls `resolvePythonInterpreter(first.ownerDir, first.root)` (as `pyCmd`).
- **If** `pyCmd` is missing or false:
  - **For const item of items:**
    - Calls `item.resolve({ ok: false, summary: "python3 is not installed; cannot replay Python core…`.
  - Returns.
- Calls `items.reduce((total, item) => total + item.req.traces.length, 0)` (as `count`).
- Calls `runtimePycache()` (as `bytecode`).
- Awaits `exec( pyCmd.exe, [...pyCmd.prefix, "-X", "utf8", "-c", DIRECT_REPLAY_SNIPPET, first.wir…` (as `outcome`).
- Calls ``${outcome.stdout}${outcome.stderr}${outcome.stopped ? `\n${outcome.stopped}` : ""}`.tr…` (as `detail`).
- Computes `ok` as `outcome.status === 0 && !outcome.stopped`.
- **If** `ok`:
  - **For const item of items:**
    - If `item.kept`, calls `store(item.req.memory, item.kept, true)`.
    - Calls `item.resolve({ ok: true, summary: item.okSummary, detail, cacheable: !!item.kept })`.
  - Returns.
- **If** `items.length` is `1`:
  - Calls `items[0]!.resolve({ ok: false, summary: `generated Python disagreed with Quint during r…`.
  - Returns.
- **For const item of items:**
  - Awaits `runPythonReplayItems([item])`.

*Source: [python.ts:513–555](../../../../../packages/vibestack/src/targets/python.ts#L513-L555)*

### `preparePythonReplayItem(req, fingerprints?)`

*Takes `req: ReplayRequest`, `fingerprints: Map<string, string>`; asynchronously returns `Promise<PreparedReplay>`.*

- Calls `missingReplayEvidence(req)` (as `missing`).
- Returns `{ immediate: missing }` if `missing`.
- Calls `path.join(req.ownerDir, "gen", "test_replay.py")` (as `testFile`).
- Returns `{ immediate: { ok: false, summary: `no generated Python replay harness found at ${testFil…` if `!fs.existsSync(testFile)`.
- Calls `resolvePythonInterpreter(req.ownerDir, req.root)` (as `pyCmd`).
- Returns `{ immediate: { ok: false, summary: "Python replay requires Python 3.12 or newer. Run uv s…` if `pyCmd` is missing or false.
- Calls `req.traces.map((trace) => wireJson({ spec: req.spec.name, trace }))` (as `lines`).
- Computes `traceContent` as ``${lines.join("\n")}\n``.
- Calls `digest(traceContent)` (as `traceHash`).
- Awaits `fingerprintPython(req.ownerDir, req.root, {})` (as `fp`).
- Computes `genInputs` as `fingerprints?.get(req.ownerDir) ?? computePythonFingerprint(path.join(req.ownerDir,…`.
- If `genInputs`, saves `req.ownerDir` in `fingerprints`.
- Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")` (as `relOwner`).
- Computes `kept` as `genInputs ? await entry(req.root, "action", `py-replay:${relOwner}:${req.spec.name}…`.
- Computes `okSummary` as ``generated Python agrees with Quint on ${req.traces.length} traces``.
- Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, detail: "", cacheable: true } }` if `kept` and `recall<boolean>(req.memory, kept)`.
- Returns `{ traceContent, kept, okSummary }`.

*Source: [python.ts:557–589](../../../../../packages/vibestack/src/targets/python.ts#L557-L589)*

### `replayPythonBatch(reqs)`

*Takes `reqs: readonly ReplayRequest[]`; asynchronously returns `Promise<StageOutcome[]>`.*

Computes `fingerprints` as `new Map<string, string>()`, then returns the result of `runGroupedReplayBatch(reqs, (req) => preparePythonReplayItem(req, fingerprints), runPyt…`.

*Source: [python.ts:591–594](../../../../../packages/vibestack/src/targets/python.ts#L591-L594)*

### `replayPythonOwner(req)`

*Takes `req: ReplayRequest`; asynchronously returns `Promise<StageOutcome>`.*

Awaits `preparePythonReplayItem(req)` (as `prep`), returns `prep.immediate` if `"immediate" in prep`, computes `key` as ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}``, and returns `new Promise<StageOutcome>((resolve) => { let queue = pythonReplayQueues.get(key); if (!qu…`.

*Source: [python.ts:596–618](../../../../../packages/vibestack/src/targets/python.ts#L596-L618)*

### `runToolStep(exe, args, cwd, env, signal?)`

*Takes `exe: string`, `args: string[]`, `cwd: string`, `env: NodeJS.ProcessEnv`, `signal: AbortSignal`; asynchronously returns `Promise<{ ok: boolean; out: string; }>`.*

Awaits `exec(exe, args, cwd, env, undefined, signal)` (as `r`), calls ``${r.stdout}${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()` (as `out`), and returns `{ ok: r.status === 0 && !r.stopped, out }`.

*Source: [python.ts:620–630](../../../../../packages/vibestack/src/targets/python.ts#L620-L630)*

### `lookupPythonStageCache(root, stage, dirPrefix, format, ownerDir, mode, memory, fresh, extraKey?, fpScope?, files?)`

*Takes `root: string`, `stage: "types" | "tests" | "action"`, `dirPrefix: string`, `format: string`, `ownerDir: string`, `mode: TestProfile`, `memory: TypecheckRequest["memory"]`, `fresh: boolean`, `extraKey: Record<string, string>`, `fpScope: PythonFingerprintScope`, `files: PythonFiles`; asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint; }>`.*

- Computes `fpKind` as `stage === "tests" ? "tests" : "types"`.
- Calls `computePythonFingerprint(ownerDir, fpKind, mode, files)` (as `inputs`).
- Awaits `fingerprintPython(ownerDir, root, fpScope)` (as `fp`).
- Computes `kept` as `!fresh && inputs !== undefined ? await (stage === "tests" ? withTestsTools(false, (…`.
- Computes `hit` as `kept && recall<PythonStageCache>(memory, kept)`.
- Returns `{ kept, fp, ...(hit?.ok ? { cached: { ok: true, summary: hit.summary, detail: hit.detail,…`.

*Source: [python.ts:632–659](../../../../../packages/vibestack/src/targets/python.ts#L632-L659)*

### `installPythonTool(pkg, stage)`

*Takes `pkg: string`, `stage: "types" | "tests" | "verify"`; returns `string`.*

Returns ``Run uv sync in the Python owner. If ${pkg} is undeclared, run uv add --dev ${pkg}. Then …`.

*Source: [python.ts:664–666](../../../../../packages/vibestack/src/targets/python.ts#L664-L666)*

### `missingPythonChecker(name, detail?)`

*Takes `name: string`, `detail: string`; returns `{ failure: string; }`.*

Computes `pkg` as `name === "ruff-format" ? "ruff" : name`, then returns `{ failure: `[${name}]\n${detail ? detail + "\n" : ""}${pkg} is unavailable. ${installPyth…`.

*Source: [python.ts:668–671](../../../../../packages/vibestack/src/targets/python.ts#L668-L671)*

### `auditPythonOwner(req, required)`

*Takes `req: TypecheckRequest`, `required: boolean`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Calls `resolvePipAuditBin(req.ownerDir, req.root)` (as `audit`).
- Returns `required ? { ok: false, summary: "pip-audit is required for Python advisory verification"…` if `audit` is missing or false.
- Calls `resolvePythonExecutable(req.ownerDir, req.root)` (as `python`).
- Computes `site` as `venvSitePackagesDir(path.join(req.ownerDir, ".venv")) ?? venvSitePackagesDir(path.j…`.
- Returns `{ ok: false, summary: "pip-audit cannot locate the project environment. Run uv sync first…` if `required` and `site` is missing or false and `python` is missing or false or `path.dirname(python)` is not `path.dirname(audit)`.
- Computes `args` as `site ? ["--path", site] : ["--local"]`.
- Awaits `runToolStep(audit, args, req.ownerDir, buildPythonEnv(req.ownerDir, undefined, req.root…` (as `report`).
- Computes `offline` as `!required && !report.ok && !PIP_AUDIT_VULN_RE.test(report.out) && PIP_AUDIT_OFFLINE…`.
- Returns `{ ok: report.ok || offline, summary: `pip-audit ${report.ok ? "passed" : offline ? "skipp…`.

*Source: [python.ts:675–696](../../../../../packages/vibestack/src/targets/python.ts#L675-L696)*

### `typecheckPythonOwner(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

Returns `undefined` if `req.owner.stages.types` is "skip", runs `checkPythonSources(req)` and `req.owner.stages.audit === "skip" || req.owner.stages.verif…` concurrently (as `[checks, audit]`), returns `checks` if `audit` is missing or false, and returns `{ ok: checks.ok && audit.ok, summary: `${checks.summary}, ${audit.summary}`, detail: [che…`.

*Source: [python.ts:698–711](../../../../../packages/vibestack/src/targets/python.ts#L698-L711)*

### `checkPythonSources(req)`

*Takes `req: TypecheckRequest`; asynchronously returns `Promise<StageOutcome>`.*

- Computes `typesMode` as `req.owner.stages.types`.
- Calls `Boolean(req.frozen)` (as `frozen`).
- Computes `skipLint` as `(req.owner.stages as { readonly lint?: string }).lint === "skip"`.
- Computes `skipFormat` as `req.owner.stages.format === "skip"`.
- Awaits `lookupPythonStageCache( req.root, "types", req.dirPrefix, "py-types-v9", req.ownerDir, …` (as `{ kept, cached, fp }`).
- Returns `cached` if `cached`.
- Calls `buildPythonEnv(req.ownerDir, undefined, req.root)` (as `env`).
- Calls `discoverPythonPackages(req.ownerDir)` (as `pkgDirs`).
- Computes `existingExtra` as `(names: readonly string[]) => names.filter((d) => fs.existsSync(path.join(req.owner…`.
- Computes `userCodeDirs` as `[...new Set([...pkgDirs, ...existingExtra(["tests", "test"])])]`.
- Computes `pyrightDirs` as `[...new Set([...userCodeDirs, ...existingExtra(["gen"])])]`.
- Computes `tyDirs` as `[...new Set([...userCodeDirs, ...existingExtra(["emulators", "gen"])])]`.
- Computes `semgrepDirs` as `[...new Set([...userCodeDirs, ...existingExtra(["emulators"])])]`.
- Computes `ruffDirs` as `userCodeDirs.length ? userCodeDirs : pyrightDirs`.
- Computes `runPolicyCheck` as `async (): Promise<{ ran: string; failure?: string }> => { const policy = await lint…`.
- Computes `runTypeChecker` as `async (): Promise<{ ran?: string; failure?: string }> => { if (typesMode === "ty") …`.
- Computes `ruffTool` as `(!skipLint || !skipFormat) && ruffDirs.length ? resolvePythonTool("ruff", req.owner…`.
- Computes `runRuffLint` as `async (): Promise<{ ran?: string; failure?: string }> => { if (skipLint || !ruffDir…`.
- Computes `runRuffFormat` as `async (): Promise<{ ran?: string; failure?: string }> => { if (skipFormat || !userC…`.
- Computes `runSemgrep` as `async (): Promise<{ ran?: string; failure?: string }> => { const semgrepBin = onPat…`.
- Computes `runUvLockCheck` as `async (): Promise<{ ran?: string; failure?: string }> => { if (!frozen || !fs.exist…`.
- Runs `runPolicyCheck()` and `runTypeChecker()` and `runRuffLint()` and `runRuffFormat()` and `runSemgrep()` and `runUvLockCheck()` concurrently (as `checks`).
- Computes `ran` as `[]`.
- Computes `failures` as `[]`.
- **For const check of checks:**
  - If `check.ran`, calls `ran.push(check.ran)`.
  - If `check.failure`, calls `failures.push(check.failure)`.
- Computes `ok` as `failures.length === 0`.
- Computes `summary` as `ok ? `Python static checks passed (${ran.join(", ")})` : `Python static checks fail…`.
- Calls `failures.join("\n\n")` (as `detail`).
- If `ok` and `kept`, calls `store(req.memory, kept, { ok, summary, detail } satisfies PythonStageCache)`.
- Returns `{ ok, summary, detail, cacheable: ok && !!kept }`.

*Source: [python.ts:713–896](../../../../../packages/vibestack/src/targets/python.ts#L713-L896)*

### `pytestCollectionPlugin(root)`

*Takes `root: string`; returns `string`.*

Returns `String.raw` import json, os, shlex, sys from pathlib import Path base = Path.cwd() root =…`.

*Source: [python.ts:898–937](../../../../../packages/vibestack/src/targets/python.ts#L898-L937)*

### `pytestCollection(dir, plugin, inputs)`

*Takes `dir: string`, `plugin: string`, `inputs: readonly string[]`; returns `{ files: Set<string>; dropped: Set<string>; passed: Set<string>; cacheable: boolean; }`.*

- Computes `files` as `new Set<string>()`.
- Computes `dropped` as `new Set<string>()`.
- Computes `passed` as `new Set<string>()`.
- Computes `known` as `new Set(inputs.filter((file) => !isPythonDriverOrExploreFile(file)))`.
- Computes `cacheable` as `true`.
- **For const file of fs.readdirSync(dir):**
  - If `!file.startsWith(plugin + ".")` or `!file.endsWith(".json")`, reads `continue;`.
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))` (as `record`).
  - Throws `Error` (`"Invalid pytest collection report"`) if `!isRecord(record)` or `record.config` is not a string or `record.volatile` is not a boolean or `!Array.isArray(record.passed)` or `!Array.i…`.
  - **For const item of record.files:**
    - Calls `files.add(item)`.
  - **For const item of record.dropped:**
    - Calls `dropped.add(item)`.
  - **For const item of record.passed:**
    - Calls `passed.add(item)`.
  - If `record.volatile` or `record.config` and `known` does not contain `record.config` or `record.imports.some((file) => !known.has(file))`, updates `cacheable = false`.
- If `[...files].some((file) => !known.has(file))`, updates `cacheable = false`.
- Returns `{ files, dropped, passed, cacheable }`.

*Source: [python.ts:939–960](../../../../../packages/vibestack/src/targets/python.ts#L939-L960)*

### `runPythonTests(req)`

*Takes `req: TestRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- Returns `undefined` if `req.owner.stages.tests` is "skip".
- Calls `collectOwnerFiles(req.ownerDir, req.root)` (as `inputs`).
- Computes `allFiles` as `inputs.files`.
- Calls `allFiles.filter((rel) => isPythonTestFile(rel))` (as `testFiles`).
- Calls `path.join(req.ownerDir, "gen", "test_properties.py")` (as `genPropsPath`).
- Computes `hasGenProps` as `req.owner.faces.hypothesis !== false && fs.existsSync(genPropsPath)`.
- Returns `{ ok: true, summary: "no Python test files found", cacheable: inputs.cacheable }` if `testFiles.length` is missing or false and `hasGenProps` is missing or false.
- Calls `resolvePytestCommand(req.ownerDir, req.root)` (as `cmd`).
- Returns `{ ok: false, summary: "pytest is unavailable", detail: installPythonTool("pytest", "tests…` if `cmd` is missing or false.
- Computes `totalFiles` as `testFiles.length + (hasGenProps ? 1 : 0)`.
- Calls `Math.min(totalFiles, req.maxWorkers && req.maxWorkers > 0 ? req.maxWorkers : os.availab…` (as `workers`).
- Computes `xdist` as `workers > 1 && hasPytestXdist(req.ownerDir, req.root)`.
- Awaits `lookupPythonStageCache( req.root, "tests", req.dirPrefix, "py-tests-v7", req.ownerDir, …` (as `{ kept, cached }`).
- Returns `cached` if `cached`.
- Calls `runtimePycache()` (as `bytecode`).
- Computes `plugin` as ``vibestack_collection_${digest(bytecode.path).slice(0, 16)}``.
- Calls `fs.writeFileSync(path.join(bytecode.path, `${plugin}.py`), pytestCollectionPlugin(req.r…`.
- Calls `buildPythonEnv( req.ownerDir, { PYTHONPYCACHEPREFIX: bytecode.path, ...(req.mode === "n…` (as `env`).
- Updates `env.PYTHONPATH = bytecode.path + path.delimiter + env.PYTHONPATH`.
- Computes `testTargets` as `[]`.
- **If** `testFiles.length`:
  - **For const dirName of ["tests", "test"]:**
    - If `fs.existsSync(path.join(req.ownerDir, dirName))`, calls `testTargets.push(dirName)`.
- **For const file of testFiles:**
  - If `!/^tests?\//.test(file)`, calls `testTargets.push(file)`.
- If `hasGenProps`, calls `testTargets.push("gen/test_properties.py")`.
- Computes `xdistArgs` as `xdist ? ["-n", String(workers), "--dist=loadfile"] : []`.
- Calls `allFiles.filter((file) => /^tests?\/.*\.py$/.test(file) && isPythonDriverOrExploreFile(…` (as `ignored`).
- Calls `path.join(bytecode.path, "pytest.xml")` (as `reportPath`).
- Computes `args` as `[ ...cmd.prefix, "-p", plugin, "-q", "--no-header", ...xdistArgs, "--ignore=gen/tes…`.
- Awaits `runToolStep(cmd.exe, args, req.ownerDir, env, req.memory.actionSignal)` (as `r`).
- Returns `{ ok: false, summary: "pytest is unavailable", detail: `${r.out}\n${installPythonTool("py…` if `r.ok` is missing or false and `cmd.viaUv ? MISSING_PYTHON_TOOL.test(r.out) : /No module named pytest\s*$/.test(r.out)`.
- Computes `cacheable` as `false`.
- **If** `r.ok`:
  - Calls `pytestCollection(bytecode.path, plugin, allFiles)` (as `collection`).
  - Updates `cacheable = inputs.cacheable && collection.cacheable`.
  - Computes `cases` as `fs.existsSync(reportPath) ? parseJunitXml(fs.readFileSync(reportPath, "utf8")) : []`.
  - Computes `executed` as `collection.passed.size > 0 && cases.some((item) => item.status === "passed")`.
  - Calls `collection.passed.has("gen/test_properties.py")` (as `generated`).
  - **If** `cases.some((item) => item.status === "failed")` or `executed` is missing or false or `hasGenProps` and `generated` is missing or false or `(testFiles.length && !testFiles.some((file) =…`:
    - Computes `missing` as `!executed ? "tests" : hasGenProps && !generated ? "generated properties" : "project…`.
    - Returns `{ ok: false, summary: `pytest did not confirm passing ${missing}`, detail: `Check PYTEST_…`.
  - **For const file of testFiles:**
    - If `collection.files` already contains `file`, reads `continue;`.
    - Calls `fs.readFileSync(path.join(req.ownerDir, file), "utf8").split(/\r?\n/)` (as `lines`).
    - If `scanPythonTestDefs(lines).some((test) => !test.inactive)`, calls `collection.dropped.add(file)`.
  - Returns `{ ok: false, summary: "pytest omitted tests from the full run", detail: `Remove filters f…` if `collection.dropped.size`.
- Computes `summary` as `r.ok ? `Python tests passed (${totalFiles} test target${totalFiles === 1 ? "" : "s"…`.
- If `cacheable` and `kept`, calls `store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache)`.
- Returns `{ ok: r.ok, summary, detail: r.out, cacheable }`.

*Source: [python.ts:962–1062](../../../../../packages/vibestack/src/targets/python.ts#L962-L1062)*

### `verifyPythonOwner(req)`

*Takes `req: VerifyRequest`; asynchronously returns `Promise<StageOutcome | undefined>`.*

- If `req.owner.stages.verify` is "audit", returns the result of `auditPythonOwner(req, true)`.
- Returns `undefined` if `req.owner.stages.verify` is not "crosshair".
- Calls `discoverPythonPackages(req.ownerDir)` (as `verifyDirs`).
- Returns `{ ok: false, summary: "no Python sources for CrossHair verification. Add a contracted fun…` if `verifyDirs.length` is missing or false.
- Calls `resolvePythonTool("crosshair", req.ownerDir, req.root)` (as `crosshairTool`).
- Returns `{ ok: false, summary: "CrossHair is unavailable", detail: installPythonTool("crosshair-to…` if `crosshairTool` is missing or false.
- Computes `src` as `path.resolve(req.ownerDir, "src") + path.sep`.
- Computes `sources` as `undefined`.
- Tries to updates `sources = req.srcFiles ?? (fs.existsSync(src) ? readSrc(req.root) : […`; if that fails, returns `{ ok: false, summary: "Cannot translate Python contracts for CrossHair", detail: error in…`.
- Calls `sources.flatMap(({ file, code, python }) => python && path.resolve(req.root, file).star…` (as `contracts`).
- Computes `snapshot` as `new Set(contracts.map(({ file }) => file))`.
- Computes `drift` as `(): StageOutcome | undefined => { const changed = (file: string) => ({ ok: false, s…`.
- Computes `checkerDir` as `crosshairTool.viaUv ? path.join(req.ownerDir, ".venv") : path.dirname(path.dirname(…`.
- Calls `readVenvDistVersion(checkerDir, "crosshair-tool")` (as `checker`).
- Calls `readVenvDistVersion(checkerDir, "z3-solver")` (as `solver`).
- Calls `Boolean(checker && solver)` (as `identifiable`).
- Awaits `lookupPythonStageCache( req.root, "action", `py-verify:${req.dirPrefix}`, "py-verify-cr…` (as `{ kept, cached }`).
- Computes `outcome` as `drift() ?? cached`.
- Returns `outcome` if `outcome`.
- Calls `runtimePycache()` (as `bytecode`).
- Computes `locations` as `new Map<string, string>()`.
- Computes `expected` as `new Set<string>()`.
- Calls `fs.realpathSync(bytecode.path)` (as `scratch`).
- **For const { file, python } of contracts:**
  - Calls `path.join(scratch, `vibestack_contract_${digest(file).slice(0, 16)}.py`)` (as `target`).
  - Calls `fs.writeFileSync(target, python.crosshair)`.
  - Calls `verifyDirs.push(target)`.
  - **For const [line, origin, post] of python.clauses:**
    - Computes `key` as ``${target}:${line}``.
    - Updates `Stores `key` → ``${file}:${origin}`` in `locations``.
    - If `post`, calls `expected.add(key)`.
- Awaits `runToolStep( crosshairTool.exe, [...crosshairTool.prefix, "check", "--report_all", ...v…` (as `r`).
- Returns `{ ok: false, summary: "CrossHair is unavailable", detail: `${r.out}\n${installPythonTool(…` if `r.ok` is missing or false and `crosshairTool.viaUv` and `MISSING_PYTHON_TOOL.test(r.out)`.
- Calls `drift()` (as `changed`).
- Returns `changed` if `changed`.
- Computes `confirmed` as `0`.
- Calls `r.out.split(/\r?\n/).filter(Boolean).map((line) => { const match = /^(.+:\d+): (.*)$/.e…` (as `reports`).
- Computes `ok` as `r.ok && confirmed > 0 && confirmed === reports.length && expected.size === 0`.
- **For const key of expected:**
  - Calls `reports.push(`${locations.get(key)}: CrossHair did not confirm this #@ ensures clause`)`.
- If `ok` is missing or false and `confirmed` is missing or false and `r.ok` and `expected.size` is missing or false, calls `reports.push("Add a #@ ensures clause before the first statement of a pure function in …`.
- Calls `reports.join("\n")` (as `detail`).
- Computes `summary` as `ok ? `CrossHair confirmed ${confirmed} contract condition${confirmed === 1 ? "" : "…`.
- If `ok` and `kept`, calls `store(req.memory, kept, { ok: true, summary, detail } satisfies PythonStageCache)`.
- Returns `{ ok, summary, detail, cacheable: ok && !!kept, }`.

*Source: [python.ts:1064–1184](../../../../../packages/vibestack/src/targets/python.ts#L1064-L1184)*

### `pythonTarget`

*Returns `TargetBackend`.*

Computes `pythonTarget` as `{ id: "python", label: "Python", mode: "native-core", extensions: PY_EXTENSIONS, ma…`.

*Source: [python.ts:1186–1203](../../../../../packages/vibestack/src/targets/python.ts#L1186-L1203)*
