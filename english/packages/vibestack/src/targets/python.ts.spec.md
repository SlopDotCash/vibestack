# Module Specification: `python.ts`

- **Source:** `packages/vibestack/src/targets/python.ts` (TypeScript, rev `1d5b95dd567d`)
- **Coverage:** 62 explained · 1 partial · 0 opaque (63 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `PythonStageCache` | readonly `ok: boolean`, readonly `summary: string`, readonly `detail: string` | `python.ts:L42-L46` |
| interface | `ResolvedPyTool` | readonly `exe: string`, readonly `prefix: string[]`, readonly `viaUv: boolean` | `python.ts:L48-L52` |
| interface | `PythonFiles` | `files: string[]`, `cacheable: boolean` | `python.ts:L58-L61` |
| interface | `PythonFingerprintScope` | readonly `types?: string`, readonly `lint?: boolean`, readonly `format?: boolean`, readonly `semgrep?: boolean`, readonly `verify?: string` | `python.ts:L411-L417` |

## Behaviors

### `wireJson` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v))`.

<details>
<summary>Details & Provenance (`python.ts:L54-L56`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:54-56` (offsets `2023..2155`, hash `35099d240439`)

</details>

### `walkPythonFiles` (function)

- **Inputs:** `dir: string`, `relBase: string`, `out: PythonFiles`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `entries` to `undefined`.
2. **Runs protected scope** with failure handling:
   1. Mutates state: entries = fs.readdirSync(dir, { withFileTypes: true }).
   **On failure** (`any exception`):
      1. Mutates state: out.cacheable = false.
      2. Returns `void`.
3. Calls `entries.sort((a, b) => a.name.localeCompare(b.name))`.
4. **Loops (for-of)** over `const item of entries`:
   1. **If** `PY_IGNORE_SET.has(item.name)`:
      1. **[Opaque expression]** `continue;` (`python.ts:L73`).
   2. Sets `rel` to `relBase ? `${relBase}/${item.name}` : item.name`.
   3. **If** `item.isDirectory()`:
      1. **If** `!item.name.startsWith(".")`:
         1. Calls `walkPythonFiles(path.join(dir, item.name), rel, out)`.
      **Otherwise:**
         1. **If** `item.isSymbolicLink()`:
            1. Stores as `target`: Calls `fs.statSync(path.join(dir, item.name), { throwIfNoEntry: false })`.
            2. **If** `isPythonInput(item.name) || target?.isDirectory()`:
               1. Mutates state: out.cacheable = false.
            3. **If** `isPythonInput(item.name) && target?.isFile()`:
               1. Calls `out.files.push(rel)`.
            **Otherwise:**
               1. **If** `item.isFile() && isPythonInput(item.name)`:
                  1. Calls `out.files.push(rel)`.

<details>
<summary>Details & Provenance (`python.ts:L63-L83`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/vibestack/src/targets/python.ts:63-83` (offsets `2225..3153`, hash `35c067cda6f4`)

</details>

### `collectOwnerFiles` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `PythonFiles`

**Execution sequence:**
1. Sets `files` to `[]`.
2. **If** `root`:
   1. Calls `files.push(...inheritedPytestFiles(root, ownerDir).map((file) => path.relative(ownerDir…`.
3. **Loops (for-of)** over `const name of [...PY_MANIFESTS, ...PY_LOCKFILES, ...PY_CONFIG_F…`:
   1. **If** `fs.existsSync(path.join(ownerDir, name))`:
      1. Calls `files.push(name)`.
4. Sets `out` to `{ files, cacheable: !fs.lstatSync(ownerDir, { throwIfNoEntry: false })?.isSymbolicL…`.
5. Calls `walkPythonFiles(ownerDir, "", out)`.
6. Returns `{ files: [...new Set(files)].sort(), cacheable: out.cacheable }`.

<details>
<summary>Details & Provenance (`python.ts:L85-L94`, status: explained)</summary>

- Raw return type: `PythonFiles`
- Source span: `packages/vibestack/src/targets/python.ts:85-94` (offsets `3155..3766`, hash `cba57bcdc512`)

</details>

### `isPythonTestFile` (function)

- **Inputs:** `relPosixPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `relPosixPath.startsWith("gen/") || isPythonDriverOrExploreFile(relPosixPath)`:
   1. Returns `false`.
2. Returns result of: Calls `/(?:^|\/)(?:test_[^/]+\.py|[^/]+_test\.py)$/.test(relPosixPath)`.

<details>
<summary>Details & Provenance (`python.ts:L96-L99`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/python.ts:96-99` (offsets `3768..4000`, hash `69be68555eed`)

</details>

### `isPythonDriverOrExploreFile` (function)

- **Inputs:** `relPosixPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `/(?:^|\/)(?:tests?\/drivers\/|driver_[^/]+\.py$)/.test(relPosixPath) || /^tests?\/bombadi…`.

<details>
<summary>Details & Provenance (`python.ts:L101-L103`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/python.ts:101-103` (offsets `4002..4196`, hash `cb72d8cc5a91`)

</details>

### `computePythonFingerprint` (function)

- **Inputs:** `ownerDir: string`, `kind: "types" | "tests" | "driver"`, `mode: string`, `knownFiles?: PythonFiles`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `!fs.existsSync(ownerDir)`:
   1. Returns `undefined`.
2. Sets `inputs` to `knownFiles ?? collectOwnerFiles(ownerDir)`.
3. **If** `!inputs.cacheable`:
   1. Returns `undefined`.
4. Sets `files` to `inputs.files`.
5. **If** `kind === "driver"`:
   1. Mutates state: files = files.filter((rel) => !isPythonTestFile(rel)).
   **Otherwise:**
      1. **If** `kind === "tests"`:
         1. Mutates state: files = files.filter((rel) => !isPythonDriverOrExploreFile(rel)).
6. Sets `parts` to `[`python-inputs-v6:${kind}:${mode}`, targetEnvironment("python", kind === "tests")]`.
7. **Loops (for-of)** over `const rel of files`:
   1. Stores as `abs`: Calls `path.join(ownerDir, rel)`.
   2. Calls `parts.push(`${rel}:${fileDigestIfExists(abs)}`)`.
8. Returns result of: Calls `digest(parts.join("\n"))`.

<details>
<summary>Details & Provenance (`python.ts:L105-L121`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:105-121` (offsets `4198..4987`, hash `ebe60cd73731`)

</details>

### `collectPythonStamps` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `clock?: { maxCtimeMs: number }`
- **Contract (declared/inferred):** Returns `readonly [string, string][]`

**Execution sequence:**
1. Sets `out` to `[]`.
2. **Loops (for-of)** over `const rel of collectOwnerFiles(ownerDir, root).files`:
   1. Stores as `abs`: Calls `path.join(ownerDir, rel)`.
   2. **Runs protected scope** with failure handling:
      1. Stores as `stat`: Calls `fs.statSync(abs, { bigint: true })`.
      2. **If** `clock && !rel.startsWith("gen/")`:
         1. Stores as `ctimeMs`: Calls `Number(stat.ctimeNs / 1_000_000n)`.
         2. **If** `ctimeMs > clock.maxCtimeMs`:
            1. Mutates state: clock.maxCtimeMs = ctimeMs.
      3. Calls `out.push([path.relative(root, abs).replaceAll(path.sep, "/"), formatStamp(stat)])`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`python.ts:L135`).
3. Returns `out`.

<details>
<summary>Details & Provenance (`python.ts:L123-L139`, status: explained)</summary>

- Raw return type: `readonly [string, string][]`
- Source span: `packages/vibestack/src/targets/python.ts:123-139` (offsets `4989..5646`, hash `83621554f515`)

</details>

### `executableInVenv` (function)

- **Inputs:** `baseDir: string`, `tool: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `binDir` to `process.platform === "win32" ? "Scripts" : "bin"`.
2. Stores as `candidate`: Calls `path.join(baseDir, ".venv", binDir, `${tool}${EXE_SUFFIX}`)`.
3. **Runs protected scope** with failure handling:
   1. Calls `fs.accessSync(candidate, fs.constants.X_OK)`.
   2. Returns `candidate`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L141-L150`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:141-150` (offsets `5648..5993`, hash `8d606cc92062`)

</details>

### `venvSitePackagesDir` (function)

- **Inputs:** `venvDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `process.platform === "win32"`:
   1. Stores as `winDir`: Calls `path.join(venvDir, "Lib", "site-packages")`.
   2. Returns `fs.existsSync(winDir) ? winDir : undefined`.
2. Stores as `libDir`: Calls `path.join(venvDir, "lib")`.
3. **If** `!fs.existsSync(libDir)`:
   1. Returns `undefined`.
4. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const item of fs.readdirSync(libDir, { withFileTypes: true })`:
      1. **If** `item.isDirectory() && item.name.startsWith("python")`:
         1. Stores as `sp`: Calls `path.join(libDir, item.name, "site-packages")`.
         2. **If** `fs.existsSync(sp)`:
            1. Returns `sp`.
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L152-L170`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:152-170` (offsets `5995..6644`, hash `826603c4ef2b`)

</details>

### `readVenvDistVersion` (function)

- **Inputs:** `venvDir: string`, `pkgName: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `sp`: Calls `venvSitePackagesDir(venvDir)`.
2. **If** `!sp`:
   1. Returns `undefined`.
3. Stores as `norm`: Calls `pkgName.toLowerCase().replaceAll("-", "_")`.
4. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const item of fs.readdirSync(sp)`:
      1. **If** `!item.endsWith(".dist-info")`:
         1. **[Opaque expression]** `continue;` (`python.ts:L178`).
      2. Stores as `lower`: Calls `item.toLowerCase()`.
      3. **If** `!lower.startsWith(`${norm}-`)`:
         1. **[Opaque expression]** `continue;` (`python.ts:L180`).
      4. Stores as `meta`: Calls `path.join(sp, item, "METADATA")`.
      5. **If** `!fs.existsSync(meta)`:
         1. **[Opaque expression]** `continue;` (`python.ts:L182`).
      6. Stores as `match`: Calls `/^Version:\s*(.+)$/m.exec(fs.readFileSync(meta, "utf8"))`.
      7. **If** `match`:
         1. Returns ``${pkgName} ${match[1]!.trim()}``.
   **On failure** (`any exception`):
      1. Returns `undefined`.
5. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L172-L190`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:172-190` (offsets `6646..7351`, hash `75c8b4e4d586`)

</details>

### `hasPytestXdist` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Loops (for-of)** over `const base of [ownerDir, ...(root && path.resolve(root) !== pat…`:
   1. Stores as `sp`: Calls `venvSitePackagesDir(path.join(base, ".venv"))`.
   2. **If** `sp && fs.existsSync(path.join(sp, "xdist"))`:
      1. Returns `true`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`python.ts:L192-L198`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/python.ts:192-198` (offsets `7353..7679`, hash `ff864a4c80e4`)

</details>

### `discoverPythonPackages` (function)

- **Inputs:** `ownerDir: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `pkgs` to `[]`.
2. **If** `fs.existsSync(path.join(ownerDir, "src"))`:
   1. Calls `pkgs.push("src")`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const item of fs.readdirSync(ownerDir, { withFileTypes: true })…`:
      1. **If** `item.isFile() && item.name.endsWith(".py") && !isPythonTestFile(item.name) && i…`:
         1. Calls `pkgs.push(`./${item.name}`)`.
      2. **If** `!item.isDirectory() || PY_IGNORE_SET.has(item.name) || item.name.startsWith(".")`:
         1. **[Opaque expression]** `continue;` (`python.ts:L208`).
      3. **If** `item.name === "src" || item.name === "gen" || item.name === "tests" || item.nam…`:
         1. **[Opaque expression]** `continue;` (`python.ts:L209`).
      4. **If** `fs.existsSync(path.join(ownerDir, item.name, "__init__.py"))`:
         1. Calls `pkgs.push(item.name)`.
   **On failure** (`any exception`):
      1. Returns `pkgs`.
4. Returns `pkgs`.

<details>
<summary>Details & Provenance (`python.ts:L200-L216`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/targets/python.ts:200-216` (offsets `7681..8549`, hash `3db92e996f54`)

</details>

### `pyrightTomlConfig` (function)

- **Inputs:** `text: string`, `checker: "pyright" | "basedpyright"`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. Stores as `{ tool }`: Calls `parseToml(text)`.
2. **If** `!isRecord(tool)`:
   1. Returns `undefined`.
3. Sets `section` to `tool[checker] ?? tool.pyright`.
4. Returns `isRecord(section) ? section : undefined`.

<details>
<summary>Details & Provenance (`python.ts:L218-L223`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:218-223` (offsets `8551..8845`, hash `11a03427b25c`)

</details>

### `omittedPythonInput` (function)

- **Inputs:** `ownerDir: string`, `include: readonly unknown[] | undefined`, `exclude: readonly unknown[]`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `inputs` to `{ files: [], cacheable: true }`.
2. **Loops (for-of)** over `const dir of ["gen", "src", "tests", "test"]`:
   1. Calls `walkPythonFiles(path.join(ownerDir, dir), dir, inputs)`.
3. Sets `matches` to `(file: string, pattern: unknown): boolean => { if (typeof pattern !== "string") ret…`.
4. Returns result of: Calls `inputs.files.find((file) => /\.pyi?$/.test(file) && (exclude.some((glob) => matches(fil…`.

<details>
<summary>Details & Provenance (`python.ts:L225-L235`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:225-235` (offsets `8847..9672`, hash `2c317e7a9372`)

</details>

### `readPyrightConfig` (function)

- **Inputs:** `ownerDir: string`, `checker: "pyright" | "basedpyright"`
- **Contract (declared/inferred):** Returns `{ error?: string; interpreter?: string; } | undefined`

**Execution sequence:**
1. Stores as `json`: Calls `fs.existsSync(path.join(ownerDir, "pyrightconfig.json"))`.
2. Sets `file` to `json ? "pyrightconfig.json" : "pyproject.toml"`.
3. Stores as `abs`: Calls `path.join(ownerDir, file)`.
4. **If** `!fs.existsSync(abs)`:
   1. Returns `undefined`.
5. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(abs, "utf8")`.
   2. Sets `config` to `json ? JSON.parse(text) as Record<string, unknown> : pyrightTomlConfig(text, checke…`.
   3. **If** `config === undefined`:
      1. Returns `undefined`.
   4. Sets `mode` to `config.typeCheckingMode`.
   5. **If** `mode !== "strict" && !(checker === "basedpyright" && mode === "all")`:
      1. Returns `{ error: `[${checker}]\n${file} must set typeCheckingMode to "strict" (got ${mode ? JSON.…`.
   6. Sets `include` to `Array.isArray(config.include) ? config.include : undefined`.
   7. Stores as `exclude`: Calls `[config.ignore, config.exclude].flatMap((value) => Array.isArray(value) ? value : [])`.
   8. **If** `exclude.some((entry) => typeof entry === "string" && /^(?:\.\/)?gen\/?$/.test(e…`:
      1. Returns `{ error: `[${checker}]\n${file} must not ignore or exclude gen/. Restore generated module…`.
   9. Stores as `omitted`: Calls `omittedPythonInput(ownerDir, include, exclude)`.
   10. **If** `omitted`:
      1. Returns `{ error: `[${checker}]\n${file} leaves ${omitted} unchecked. Include ${omitted.split("/")…`.
   11. **If** `config.venv || config.venvPath || config.pythonPath || config.extends`:
      1. Returns `{}`.
   12. Returns `{ interpreter: executableInVenv(ownerDir, "python") ?? executableInVenv(ownerDir, "python…`.
   **On failure** (`error (error)`):
      1. Returns `{ error: `[${checker}]\nfailed to parse ${file}: ${error instanceof Error ? error.message…`.

<details>
<summary>Details & Provenance (`python.ts:L237-L262`, status: explained)</summary>

- Raw return type: `{ error?: string; interpreter?: string; } | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:237-262` (offsets `9674..11584`, hash `3faab9e5d6ce`)

</details>

### `writeStrictPyrightConfig` (function)

- **Inputs:** `root: string`, `ownerDir: string`, `dirs: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `absOwner`: Calls `path.resolve(ownerDir)`.
2. Stores as `absDirs`: Calls `dirs.map((d) => path.resolve(absOwner, d))`.
3. Stores as `extraPaths`: Calls `[path.resolve(absOwner, "src"), absOwner].filter((p) => fs.existsSync(p))`.
4. Stores as `hasVenv`: Calls `fs.existsSync(path.join(absOwner, ".venv"))`.
5. Sets `cfg` to `{ include: absDirs, exclude: [...PY_IGNORE_DIRS].map((d) => path.resolve(absOwner, …`.
6. Stores as `cfgPath`: Calls `path.join(cacheDirectory(root), `pyright-strict-${digest(absOwner).slice(0, 10)}.json`)`.
7. Calls `writeWhole(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`)`.
8. Returns `cfgPath`.

<details>
<summary>Details & Provenance (`python.ts:L264-L280`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:264-280` (offsets `11586..12424`, hash `88ccf7d70416`)

</details>

### `pyprojectMentions` (function)

- **Inputs:** `ownerDir: string`, `tool: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `pyproj`: Calls `path.join(ownerDir, "pyproject.toml")`.
2. **If** `!fs.existsSync(pyproj)`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(fs.readFileSync…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`python.ts:L282-L290`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/targets/python.ts:282-290` (offsets `12426..12756`, hash `d9ca27688700`)

</details>

### `resolvePythonTool` (function)

- **Inputs:** `tool: string`, `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `ResolvedPyTool | undefined`

**Execution sequence:**
1. Stores as `ownerVenv`: Calls `executableInVenv(ownerDir, tool)`.
2. **If** `ownerVenv`:
   1. Returns `{ exe: ownerVenv, prefix: [], viaUv: false }`.
3. **If** `root && path.resolve(root) !== path.resolve(ownerDir)`:
   1. Stores as `rootVenv`: Calls `executableInVenv(root, tool)`.
   2. **If** `rootVenv`:
      1. Returns `{ exe: rootVenv, prefix: [], viaUv: false }`.
4. Stores as `onPathBin`: Calls `onPath(tool)`.
5. **If** `onPathBin`:
   1. Returns `{ exe: onPathBin, prefix: [], viaUv: false }`.
6. Stores as `uvBin`: Calls `onPath("uv")`.
7. **If** `uvBin`:
   1. **If** `fs.existsSync(path.join(ownerDir, ".venv"))`:
      1. Returns `{ exe: uvBin, prefix: ["run", "--no-sync", tool], viaUv: true }`.
   2. **If** `fs.existsSync(path.join(ownerDir, "uv.lock")) || pyprojectMentions(ownerDir, to…`:
      1. Returns `{ exe: uvBin, prefix: ["run", tool], viaUv: true }`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L292-L311`, status: explained)</summary>

- Raw return type: `ResolvedPyTool | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:292-311` (offsets `12758..13652`, hash `220a0fbcef1f`)

</details>

### `resolvePythonInterpreter` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `ResolvedPyTool | undefined`

**Execution sequence:**
1. Sets `direct` to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
2. **If** `direct`:
   1. Returns `{ exe: direct, prefix: [], viaUv: false }`.
3. **If** `root && path.resolve(root) !== path.resolve(ownerDir)`:
   1. Sets `rootPy` to `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
   2. **If** `rootPy`:
      1. Returns `{ exe: rootPy, prefix: [], viaUv: false }`.
4. Sets `onPathPy` to `onPath("python3") ?? onPath("python")`.
5. **If** `onPathPy`:
   1. Returns `{ exe: onPathPy, prefix: [], viaUv: false }`.
6. Stores as `uvBin`: Calls `onPath("uv")`.
7. **If** `uvBin && fs.existsSync(path.join(ownerDir, ".venv"))`:
   1. Returns `{ exe: uvBin, prefix: ["run", "--no-sync", "python"], viaUv: true }`.
8. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L313-L327`, status: explained)</summary>

- Raw return type: `ResolvedPyTool | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:313-327` (offsets `13654..14457`, hash `275eeabac478`)

</details>

### `resolvePytestCommand` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `ResolvedPyTool | undefined`

**Execution sequence:**
1. Stores as `direct`: Calls `resolvePythonTool("pytest", ownerDir, root)`.
2. **If** `direct`:
   1. Returns `direct`.
3. Sets `venvPy` to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
4. **If** `venvPy`:
   1. Returns `{ exe: venvPy, prefix: ["-m", "pytest"], viaUv: false }`.
5. Stores as `py3`: Calls `onPath("python3")`.
6. **If** `py3`:
   1. Returns `{ exe: py3, prefix: ["-m", "pytest"], viaUv: false }`.
7. Returns `undefined`.

<details>
<summary>Details & Provenance (`python.ts:L329-L337`, status: explained)</summary>

- Raw return type: `ResolvedPyTool | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:329-337` (offsets `14459..14943`, hash `3795f95b446f`)

</details>

### `resolvePythonExecutable` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `own` to `executableInVenv(ownerDir, "python3") ?? executableInVenv(ownerDir, "python")`.
2. **If** `own`:
   1. Returns `own`.
3. **If** `root && path.resolve(root) !== path.resolve(ownerDir)`:
   1. Sets `parent` to `executableInVenv(root, "python3") ?? executableInVenv(root, "python")`.
   2. **If** `parent`:
      1. Returns `parent`.
4. Returns `onPath("python3") ?? onPath("python")`.

<details>
<summary>Details & Provenance (`python.ts:L339-L347`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:339-347` (offsets `14945..15386`, hash `3b68d658d611`)

</details>

### `buildPythonEnv` (exported function)

- **Inputs:** `ownerDir: string`, `extra?: Record<string, string>`, `root?: string`
- **Contract (declared/inferred):** Returns `NodeJS.ProcessEnv`

**Execution sequence:**
1. Sets `pathParts` to `[ownerDir]`.
2. Stores as `srcDir`: Calls `path.join(ownerDir, "src")`.
3. **If** `fs.existsSync(srcDir)`:
   1. Calls `pathParts.push(srcDir)`.
4. **If** `process.env.PYTHONPATH`:
   1. Calls `pathParts.push(process.env.PYTHONPATH)`.
5. Sets `env` to `{ ...process.env, PYTHONPATH: pathParts.join(path.delimiter), PYTHONPYCACHEPREFIX: …`.
6. **[Opaque expression]** `delete env.PYTHONDONTWRITEBYTECODE` (`python.ts:L360`).
7. **[Opaque expression]** `delete env.PYTHONOPTIMIZE` (`python.ts:L361`).
8. Returns `env`.

<details>
<summary>Details & Provenance (`python.ts:L349-L363`, status: partial)</summary>

- Raw return type: `NodeJS.ProcessEnv`
- Source span: `packages/vibestack/src/targets/python.ts:349-363` (offsets `15388..16000`, hash `70475b6b014a`)

</details>

### `runtimePycache` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vibestack-python-"))`.

<details>
<summary>Details & Provenance (`python.ts:L365-L367`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/targets/python.ts:365-367` (offsets `16002..16111`, hash `d2b215216dc6`)

</details>

### `probeResolvedVersion` (function)

- **Inputs:** `tool: ResolvedPyTool | undefined`, `cwd: string`, `distPkg?: { ownerDir: string; root?: string; name: string…`
- **Contract (declared/inferred):** Asynchronously returns `Promise<string | undefined>`

**Execution sequence:**
1. **If** `!tool`:
   1. Returns `undefined`.
2. **If** `distPkg`:
   1. Sets `venvDir` to `tool.viaUv ? path.join(distPkg.ownerDir, ".venv") : path.dirname(path.dirname(tool.…`.
   2. Sets `fast` to `(tool.viaUv || fs.existsSync(path.join(venvDir, "pyvenv.cfg"))) ? readVenvDistVersi…`.
   3. **If** `fast || distPkg.name === "crosshair-tool"`:
      1. Returns `fast`.
3. Returns result of: Calls `probeToolVersion(tool.exe, [...tool.prefix, "--version"], cwd)`.

<details>
<summary>Details & Provenance (`python.ts:L369-L383`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/targets/python.ts:369-383` (offsets `16113..16748`, hash `4d23ce304303`)

</details>

### `binStamp` (function)

- **Inputs:** `bin: string | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!bin`:
   1. Returns `""`.
2. **Runs protected scope** with failure handling:
   1. Returns ``${bin}@${formatStamp(fs.statSync(bin, { bigint: true }))}``.
   **On failure** (`any exception`):
      1. Returns `bin`.

<details>
<summary>Details & Provenance (`python.ts:L388-L395`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:388-395` (offsets `16857..17046`, hash `ccaada1f5963`)

</details>

### `toolSignature` (function)

- **Inputs:** `tool: ResolvedPyTool | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `tool ? `${binStamp(tool.exe)}\0${tool.prefix.join(" ")}` : ""`.

<details>
<summary>Details & Provenance (`python.ts:L397-L399`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:397-399` (offsets `17048..17188`, hash `621b18d33e54`)

</details>

### `resolvePipAuditBin` (function)

- **Inputs:** `ownerDir: string`, `root?: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `ownerVenv`: Calls `executableInVenv(ownerDir, "pip-audit")`.
2. **If** `ownerVenv`:
   1. Returns `ownerVenv`.
3. **If** `root && path.resolve(root) !== path.resolve(ownerDir)`:
   1. Stores as `rootVenv`: Calls `executableInVenv(root, "pip-audit")`.
   2. **If** `rootVenv`:
      1. Returns `rootVenv`.
4. Returns result of: Calls `onPath("pip-audit")`.

<details>
<summary>Details & Provenance (`python.ts:L401-L409`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/targets/python.ts:401-409` (offsets `17190..17560`, hash `321d89ee06b4`)

</details>

### `fingerprintPython` (function)

- **Inputs:** `ownerDir: string`, `root?: string`, `scope: PythonFingerprintScope`
- **Contract (declared/inferred):** Asynchronously returns `Promise<TargetFingerprint>`

**Execution sequence:**
1. Sets `cwd` to `fs.existsSync(ownerDir) ? ownerDir : process.cwd()`.
2. Stores as `pyBin`: Calls `resolvePythonExecutable(ownerDir, root)`.
3. Stores as `uvBin`: Calls `onPath("uv")`.
4. Sets `typesMode` to `scope.types`.
5. Sets `wantPyright` to `typesMode === "pyright" || typesMode === "auto"`.
6. Sets `wantBasedPyright` to `typesMode === "basedpyright"`.
7. Sets `wantTy` to `typesMode === "ty"`.
8. Sets `wantMypy` to `typesMode === "mypy"`.
9. Stores as `wantRuff`: Calls `Boolean(scope.lint || scope.format)`.
10. Sets `wantSemgrep` to `Boolean(scope.semgrep) && fs.existsSync(path.join(ownerDir, "gen", "_vibestack.semg…`.
11. Sets `wantCrosshair` to `scope.verify === "crosshair"`.
12. Sets `pyrightTool` to `wantPyright ? resolvePythonTool("pyright", ownerDir, root) : undefined`.
13. Sets `basedpyrightTool` to `wantBasedPyright ? resolvePythonTool("basedpyright", ownerDir, root) : undefined`.
14. Sets `tyTool` to `wantTy ? resolvePythonTool("ty", ownerDir, root) : undefined`.
15. Sets `mypyTool` to `wantMypy ? resolvePythonTool("mypy", ownerDir, root) : undefined`.
16. Sets `ruffTool` to `wantRuff ? resolvePythonTool("ruff", ownerDir, root) : undefined`.
17. Sets `semgrepBin` to `wantSemgrep ? onPath("semgrep") : undefined`.
18. Sets `crosshairTool` to `wantCrosshair ? resolvePythonTool("crosshair", ownerDir, root) : undefined`.
19. Stores as `cacheKey`: Calls `[ ownerDir, root ?? "", typesMode ?? "", String(wantRuff), String(wantSemgrep), String(…`.
20. Stores as `cached`: Calls `fingerprintCache.get(cacheKey)`.
21. **If** `cached`:
   1. Returns `cached`.
22. Stores as `pending`: Calls `(async (): Promise<TargetFingerprint> => { const [pyVer, uvVer, pyrightVer, basedpyrigh…`.
23. **If** `fingerprintCache.size >= MAX_FINGERPRINT_CACHE`:
   1. Calls `fingerprintCache.clear()`.
24. Mutates state: Stores `cacheKey` → `pending` in `fingerprintCache`.
25. Calls `pending.catch(() => fingerprintCache.delete(cacheKey))`.
26. Returns `pending`.

<details>
<summary>Details & Provenance (`python.ts:L426-L501`, status: explained)</summary>

- Raw return type: `Promise<TargetFingerprint>`
- Source span: `packages/vibestack/src/targets/python.ts:426-501` (offsets `17860..21342`, hash `4514288b2df8`)

</details>

### `DIRECT_REPLAY_SNIPPET` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `DIRECT_REPLAY_SNIPPET`: Calls `[ "import sys", "from gen.test_replay import test_initial_invariants, replay_traces", "…`.

<details>
<summary>Details & Provenance (`python.ts:L505-L511`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:505-511` (offsets `21436..21728`, hash `c4ffffb9ec9a`)

</details>

### `runPythonReplayItems` (function)

- **Inputs:** `items: readonly ReplayItem[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `items.length === 0`:
   1. Returns `void`.
2. Sets `first` to `items[0]!.req`.
3. Stores as `pyCmd`: Calls `resolvePythonInterpreter(first.ownerDir, first.root)`.
4. **If** `!pyCmd`:
   1. **Loops (for-of)** over `const item of items`:
      1. Calls `item.resolve({ ok: false, summary: "python3 is not installed; cannot replay Python core…`.
   2. Returns `void`.
5. Stores as `count`: Calls `items.reduce((total, item) => total + item.req.traces.length, 0)`.
6. Stores as `bytecode`: Calls `runtimePycache()`.
7. Stores as `outcome`: Awaits `exec( pyCmd.exe, [...pyCmd.prefix, "-X", "utf8", "-c", DIRECT_REPLAY_SNIPPET, first.wir…`.
8. Stores as `detail`: Calls ``${outcome.stdout}${outcome.stderr}${outcome.stopped ? `\n${outcome.stopped}` : ""}`.tr…`.
9. Sets `ok` to `outcome.status === 0 && !outcome.stopped`.
10. **If** `ok`:
   1. **Loops (for-of)** over `const item of items`:
      1. **If** `item.kept`:
         1. Calls `store(item.req.memory, item.kept, true)`.
      2. Calls `item.resolve({ ok: true, summary: item.okSummary, detail, cacheable: !!item.kept })`.
   2. Returns `void`.
11. **If** `items.length === 1`:
   1. Calls `items[0]!.resolve({ ok: false, summary: `generated Python disagreed with Quint during r…`.
   2. Returns `void`.
12. **Loops (for-of)** over `const item of items`:
   1. Awaits `runPythonReplayItems([item])`.

<details>
<summary>Details & Provenance (`python.ts:L513-L555`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/vibestack/src/targets/python.ts:513-555` (offsets `21730..23262`, hash `164b1ae2af0c`)

</details>

### `preparePythonReplayItem` (function)

- **Inputs:** `req: ReplayRequest`, `fingerprints?: Map<string, string>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PreparedReplay>`

**Execution sequence:**
1. Stores as `missing`: Calls `missingReplayEvidence(req)`.
2. **If** `missing`:
   1. Returns `{ immediate: missing }`.
3. Stores as `testFile`: Calls `path.join(req.ownerDir, "gen", "test_replay.py")`.
4. **If** `!fs.existsSync(testFile)`:
   1. Returns `{ immediate: { ok: false, summary: `no generated Python replay harness found at ${testFil…`.
5. Stores as `pyCmd`: Calls `resolvePythonInterpreter(req.ownerDir, req.root)`.
6. **If** `!pyCmd`:
   1. Returns `{ immediate: { ok: false, summary: "Python replay requires Python 3.12 or newer. Run uv s…`.
7. Stores as `lines`: Calls `req.traces.map((trace) => wireJson({ spec: req.spec.name, trace }))`.
8. Sets `traceContent` to ``${lines.join("\n")}\n``.
9. Stores as `traceHash`: Calls `digest(traceContent)`.
10. Stores as `fp`: Awaits `fingerprintPython(req.ownerDir, req.root, {})`.
11. Sets `genInputs` to `fingerprints?.get(req.ownerDir) ?? computePythonFingerprint(path.join(req.ownerDir,…`.
12. **If** `genInputs`:
   1. Mutates state: Stores `req.ownerDir` → `genInputs` in `fingerprints`.
13. Stores as `relOwner`: Calls `path.relative(req.root, req.ownerDir).replaceAll(path.sep, "/")`.
14. Sets `kept` to `genInputs ? await entry(req.root, "action", `py-replay:${relOwner}:${req.spec.name}…`.
15. Sets `okSummary` to ``generated Python agrees with Quint on ${req.traces.length} traces``.
16. **If** `kept && recall<boolean>(req.memory, kept)`:
   1. Returns `{ immediate: { ok: true, summary: `${okSummary} (cached)`, detail: "", cacheable: true } }`.
17. Returns `{ traceContent, kept, okSummary }`.

<details>
<summary>Details & Provenance (`python.ts:L557-L589`, status: explained)</summary>

- Raw return type: `Promise<PreparedReplay>`
- Source span: `packages/vibestack/src/targets/python.ts:557-589` (offsets `23264..25072`, hash `c93a6937b7af`)

</details>

### `replayPythonBatch` (exported function)

- **Inputs:** `reqs: readonly ReplayRequest[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome[]>`

**Execution sequence:**
1. Sets `fingerprints` to `new Map<string, string>()`.
2. Returns result of: Calls `runGroupedReplayBatch(reqs, (req) => preparePythonReplayItem(req, fingerprints), runPyt…`.

<details>
<summary>Details & Provenance (`python.ts:L591-L594`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome[]>`
- Source span: `packages/vibestack/src/targets/python.ts:591-594` (offsets `25074..25337`, hash `69dee360508c`)

</details>

### `replayPythonOwner` (function)

- **Inputs:** `req: ReplayRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Stores as `prep`: Awaits `preparePythonReplayItem(req)`.
2. **If** `"immediate" in prep`:
   1. Returns `prep.immediate`.
3. Sets `key` to ``${path.resolve(req.ownerDir)}\0${Boolean(req.wireRoundtrip)}``.
4. Returns `new Promise<StageOutcome>((resolve) => { let queue = pythonReplayQueues.get(key); if (!qu…`.

<details>
<summary>Details & Provenance (`python.ts:L596-L618`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/python.ts:596-618` (offsets `25339..26164`, hash `4a4951365761`)

</details>

### `runToolStep` (function)

- **Inputs:** `exe: string`, `args: string[]`, `cwd: string`, `env: NodeJS.ProcessEnv`, `signal?: AbortSignal`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ ok: boolean; out: string; }>`

**Execution sequence:**
1. Stores as `r`: Awaits `exec(exe, args, cwd, env, undefined, signal)`.
2. Stores as `out`: Calls ``${r.stdout}${r.stderr}${r.stopped ? `\n${r.stopped}` : ""}`.trim()`.
3. Returns `{ ok: r.status === 0 && !r.stopped, out }`.

<details>
<summary>Details & Provenance (`python.ts:L620-L630`, status: explained)</summary>

- Raw return type: `Promise<{ ok: boolean; out: string; }>`
- Source span: `packages/vibestack/src/targets/python.ts:620-630` (offsets `26166..26535`, hash `7292a066d9b1`)

</details>

### `lookupPythonStageCache` (function)

- **Inputs:** `root: string`, `stage: "types" | "tests" | "action"`, `dirPrefix: string`, `format: string`, `ownerDir: string`, `mode: TestProfile`, `memory: TypecheckRequest["memory"]`, `fresh: boolean`, `extraKey?: Record<string, string>`, `fpScope?: PythonFingerprintScope`, `files?: PythonFiles`
- **Contract (declared/inferred):** Asynchronously returns `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint; }>`

**Execution sequence:**
1. Sets `fpKind` to `stage === "tests" ? "tests" : "types"`.
2. Stores as `inputs`: Calls `computePythonFingerprint(ownerDir, fpKind, mode, files)`.
3. Stores as `fp`: Awaits `fingerprintPython(ownerDir, root, fpScope)`.
4. Sets `kept` to `!fresh && inputs !== undefined ? await (stage === "tests" ? withTestsTools(false, (…`.
5. Sets `hit` to `kept && recall<PythonStageCache>(memory, kept)`.
6. Returns `{ kept, fp, ...(hit?.ok ? { cached: { ok: true, summary: hit.summary, detail: hit.detail,…`.

<details>
<summary>Details & Provenance (`python.ts:L632-L659`, status: explained)</summary>

- Raw return type: `Promise<{ kept: Awaited<ReturnType<typeof entry>> | undefined; cached?: StageOutcome; fp: TargetFingerprint; }>`
- Source span: `packages/vibestack/src/targets/python.ts:632-659` (offsets `26537..27705`, hash `1bd9f1968b4b`)

</details>

### `installPythonTool` (function)

- **Inputs:** `pkg: string`, `stage: "types" | "tests" | "verify"`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``Run uv sync in the Python owner. If ${pkg} is undeclared, run uv add --dev ${pkg}. Then …`.

<details>
<summary>Details & Provenance (`python.ts:L664-L666`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:664-666` (offsets `28037..28284`, hash `66ffd5c0089a`)

</details>

### `missingPythonChecker` (function)

- **Inputs:** `name: string`, `detail?: string`
- **Contract (declared/inferred):** Returns `{ failure: string; }`

**Execution sequence:**
1. Sets `pkg` to `name === "ruff-format" ? "ruff" : name`.
2. Returns `{ failure: `[${name}]\n${detail ? detail + "\n" : ""}${pkg} is unavailable. ${installPyth…`.

<details>
<summary>Details & Provenance (`python.ts:L668-L671`, status: explained)</summary>

- Raw return type: `{ failure: string; }`
- Source span: `packages/vibestack/src/targets/python.ts:668-671` (offsets `28286..28549`, hash `005c944c23f0`)

</details>

### `auditPythonOwner` (function)

- **Inputs:** `req: TypecheckRequest`, `required: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. Stores as `audit`: Calls `resolvePipAuditBin(req.ownerDir, req.root)`.
2. **If** `!audit`:
   1. Returns `required ? { ok: false, summary: "pip-audit is required for Python advisory verification"…`.
3. Stores as `python`: Calls `resolvePythonExecutable(req.ownerDir, req.root)`.
4. Sets `site` to `venvSitePackagesDir(path.join(req.ownerDir, ".venv")) ?? venvSitePackagesDir(path.j…`.
5. **If** `required && !site && (!python || path.dirname(python) !== path.dirname(audit))`:
   1. Returns `{ ok: false, summary: "pip-audit cannot locate the project environment. Run uv sync first…`.
6. Sets `args` to `site ? ["--path", site] : ["--local"]`.
7. Stores as `report`: Awaits `runToolStep(audit, args, req.ownerDir, buildPythonEnv(req.ownerDir, undefined, req.root…`.
8. Sets `offline` to `!required && !report.ok && !PIP_AUDIT_VULN_RE.test(report.out) && PIP_AUDIT_OFFLINE…`.
9. Returns `{ ok: report.ok || offline, summary: `pip-audit ${report.ok ? "passed" : offline ? "skipp…`.

<details>
<summary>Details & Provenance (`python.ts:L675-L696`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/python.ts:675-696` (offsets `28685..30094`, hash `9ed9c34289e5`)

</details>

### `typecheckPythonOwner` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `req.owner.stages.types === "skip"`:
   1. Returns `undefined`.
2. Stores as `[checks, audit]`: **Runs concurrently**: `checkPythonSources(req)`, `req.owner.stages.audit === "skip" || req.owner.stages.verif…`
3. **If** `!audit`:
   1. Returns `checks`.
4. Returns `{ ok: checks.ok && audit.ok, summary: `${checks.summary}, ${audit.summary}`, detail: [che…`.

<details>
<summary>Details & Provenance (`python.ts:L698-L711`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/python.ts:698-711` (offsets `30096..30676`, hash `28f771bc148f`)

</details>

### `checkPythonSources` (function)

- **Inputs:** `req: TypecheckRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome>`

**Execution sequence:**
1. Sets `typesMode` to `req.owner.stages.types`.
2. Stores as `frozen`: Calls `Boolean(req.frozen)`.
3. Sets `skipLint` to `(req.owner.stages as { readonly lint?: string }).lint === "skip"`.
4. Sets `skipFormat` to `req.owner.stages.format === "skip"`.
5. Stores as `{ kept, cached, fp }`: Awaits `lookupPythonStageCache( req.root, "types", req.dirPrefix, "py-types-v9", req.ownerDir, …`.
6. **If** `cached`:
   1. Returns `cached`.
7. Stores as `env`: Calls `buildPythonEnv(req.ownerDir, undefined, req.root)`.
8. Stores as `pkgDirs`: Calls `discoverPythonPackages(req.ownerDir)`.
9. Sets `existingExtra` to `(names: readonly string[]) => names.filter((d) => fs.existsSync(path.join(req.owner…`.
10. Sets `userCodeDirs` to `[...new Set([...pkgDirs, ...existingExtra(["tests", "test"])])]`.
11. Sets `pyrightDirs` to `[...new Set([...userCodeDirs, ...existingExtra(["gen"])])]`.
12. Sets `tyDirs` to `[...new Set([...userCodeDirs, ...existingExtra(["emulators", "gen"])])]`.
13. Sets `semgrepDirs` to `[...new Set([...userCodeDirs, ...existingExtra(["emulators"])])]`.
14. Sets `ruffDirs` to `userCodeDirs.length ? userCodeDirs : pyrightDirs`.
15. Sets `runPolicyCheck` to `async (): Promise<{ ran: string; failure?: string }> => { const policy = await lint…`.
16. Sets `runTypeChecker` to `async (): Promise<{ ran?: string; failure?: string }> => { if (typesMode === "ty") …`.
17. Sets `ruffTool` to `(!skipLint || !skipFormat) && ruffDirs.length ? resolvePythonTool("ruff", req.owner…`.
18. Sets `runRuffLint` to `async (): Promise<{ ran?: string; failure?: string }> => { if (skipLint || !ruffDir…`.
19. Sets `runRuffFormat` to `async (): Promise<{ ran?: string; failure?: string }> => { if (skipFormat || !userC…`.
20. Sets `runSemgrep` to `async (): Promise<{ ran?: string; failure?: string }> => { const semgrepBin = onPat…`.
21. Sets `runUvLockCheck` to `async (): Promise<{ ran?: string; failure?: string }> => { if (!frozen || !fs.exist…`.
22. Stores as `checks`: **Runs concurrently**: `runPolicyCheck()`, `runTypeChecker()`, `runRuffLint()`, `runRuffFormat()`, `runSemgrep()`, `runUvLockCheck()`
23. Sets `ran` to `[]`.
24. Sets `failures` to `[]`.
25. **Loops (for-of)** over `const check of checks`:
   1. **If** `check.ran`:
      1. Calls `ran.push(check.ran)`.
   2. **If** `check.failure`:
      1. Calls `failures.push(check.failure)`.
26. Sets `ok` to `failures.length === 0`.
27. Sets `summary` to `ok ? `Python static checks passed (${ran.join(", ")})` : `Python static checks fail…`.
28. Stores as `detail`: Calls `failures.join("\n\n")`.
29. **If** `ok && kept`:
   1. Calls `store(req.memory, kept, { ok, summary, detail } satisfies PythonStageCache)`.
30. Returns `{ ok, summary, detail, cacheable: ok && !!kept }`.

<details>
<summary>Details & Provenance (`python.ts:L713-L896`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome>`
- Source span: `packages/vibestack/src/targets/python.ts:713-896` (offsets `30678..39512`, hash `8c5280d252cc`)

</details>

### `pytestCollectionPlugin` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `String.raw` import json, os, shlex, sys from pathlib import Path base = Path.cwd() root =…`.

<details>
<summary>Details & Provenance (`python.ts:L898-L937`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/targets/python.ts:898-937` (offsets `39514..41353`, hash `0eca0abd63e5`)

</details>

### `pytestCollection` (function)

- **Inputs:** `dir: string`, `plugin: string`, `inputs: readonly string[]`
- **Contract (declared/inferred):** Returns `{ files: Set<string>; dropped: Set<string>; passed: Set<string>; cacheable: boolean; }`

**Execution sequence:**
1. Sets `files` to `new Set<string>()`.
2. Sets `dropped` to `new Set<string>()`.
3. Sets `passed` to `new Set<string>()`.
4. Sets `known` to `new Set(inputs.filter((file) => !isPythonDriverOrExploreFile(file)))`.
5. Sets `cacheable` to `true`.
6. **Loops (for-of)** over `const file of fs.readdirSync(dir)`:
   1. **If** `!file.startsWith(plugin + ".") || !file.endsWith(".json")`:
      1. **[Opaque expression]** `continue;` (`python.ts:L946`).
   2. Stores as `record`: Calls `JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))`.
   3. **If** `!isRecord(record) || typeof record.config !== "string" || typeof record.volatil…`:
      1. **Throws** `new Error("Invalid pytest collection report")`.
   4. **Loops (for-of)** over `const item of record.files`:
      1. Calls `files.add(item)`.
   5. **Loops (for-of)** over `const item of record.dropped`:
      1. Calls `dropped.add(item)`.
   6. **Loops (for-of)** over `const item of record.passed`:
      1. Calls `passed.add(item)`.
   7. **If** `record.volatile || (record.config && !known.has(record.config)) || record.impor…`:
      1. Mutates state: cacheable = false.
7. **If** `[...files].some((file) => !known.has(file))`:
   1. Mutates state: cacheable = false.
8. Returns `{ files, dropped, passed, cacheable }`.

<details>
<summary>Details & Provenance (`python.ts:L939-L960`, status: explained)</summary>

- Raw return type: `{ files: Set<string>; dropped: Set<string>; passed: Set<string>; cacheable: boolean; }`
- Source span: `packages/vibestack/src/targets/python.ts:939-960` (offsets `41355..42739`, hash `3a783c42f3d6`)

</details>

### `runPythonTests` (function)

- **Inputs:** `req: TestRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `req.owner.stages.tests === "skip"`:
   1. Returns `undefined`.
2. Stores as `inputs`: Calls `collectOwnerFiles(req.ownerDir, req.root)`.
3. Sets `allFiles` to `inputs.files`.
4. Stores as `testFiles`: Calls `allFiles.filter((rel) => isPythonTestFile(rel))`.
5. Stores as `genPropsPath`: Calls `path.join(req.ownerDir, "gen", "test_properties.py")`.
6. Sets `hasGenProps` to `req.owner.faces.hypothesis !== false && fs.existsSync(genPropsPath)`.
7. **If** `!testFiles.length && !hasGenProps`:
   1. Returns `{ ok: true, summary: "no Python test files found", cacheable: inputs.cacheable }`.
8. Stores as `cmd`: Calls `resolvePytestCommand(req.ownerDir, req.root)`.
9. **If** `!cmd`:
   1. Returns `{ ok: false, summary: "pytest is unavailable", detail: installPythonTool("pytest", "tests…`.
10. Sets `totalFiles` to `testFiles.length + (hasGenProps ? 1 : 0)`.
11. Stores as `workers`: Calls `Math.min(totalFiles, req.maxWorkers && req.maxWorkers > 0 ? req.maxWorkers : os.availab…`.
12. Sets `xdist` to `workers > 1 && hasPytestXdist(req.ownerDir, req.root)`.
13. Stores as `{ kept, cached }`: Awaits `lookupPythonStageCache( req.root, "tests", req.dirPrefix, "py-tests-v7", req.ownerDir, …`.
14. **If** `cached`:
   1. Returns `cached`.
15. Stores as `bytecode`: Calls `runtimePycache()`.
16. Sets `plugin` to ``vibestack_collection_${digest(bytecode.path).slice(0, 16)}``.
17. Calls `fs.writeFileSync(path.join(bytecode.path, `${plugin}.py`), pytestCollectionPlugin(req.r…`.
18. Stores as `env`: Calls `buildPythonEnv( req.ownerDir, { PYTHONPYCACHEPREFIX: bytecode.path, ...(req.mode === "n…`.
19. Mutates state: env.PYTHONPATH = bytecode.path + path.delimiter + env.PYTHONPATH.
20. Sets `testTargets` to `[]`.
21. **If** `testFiles.length`:
   1. **Loops (for-of)** over `const dirName of ["tests", "test"]`:
      1. **If** `fs.existsSync(path.join(req.ownerDir, dirName))`:
         1. Calls `testTargets.push(dirName)`.
22. **Loops (for-of)** over `const file of testFiles`:
   1. **If** `!/^tests?\//.test(file)`:
      1. Calls `testTargets.push(file)`.
23. **If** `hasGenProps`:
   1. Calls `testTargets.push("gen/test_properties.py")`.
24. Sets `xdistArgs` to `xdist ? ["-n", String(workers), "--dist=loadfile"] : []`.
25. Stores as `ignored`: Calls `allFiles.filter((file) => /^tests?\/.*\.py$/.test(file) && isPythonDriverOrExploreFile(…`.
26. Stores as `reportPath`: Calls `path.join(bytecode.path, "pytest.xml")`.
27. Sets `args` to `[ ...cmd.prefix, "-p", plugin, "-q", "--no-header", ...xdistArgs, "--ignore=gen/tes…`.
28. Stores as `r`: Awaits `runToolStep(cmd.exe, args, req.ownerDir, env, req.memory.actionSignal)`.
29. **If** `!r.ok && (cmd.viaUv ? MISSING_PYTHON_TOOL.test(r.out) : /No module named pytest…`:
   1. Returns `{ ok: false, summary: "pytest is unavailable", detail: `${r.out}\n${installPythonTool("py…`.
30. Sets `cacheable` to `false`.
31. **If** `r.ok`:
   1. Stores as `collection`: Calls `pytestCollection(bytecode.path, plugin, allFiles)`.
   2. Mutates state: cacheable = inputs.cacheable && collection.cacheable.
   3. Sets `cases` to `fs.existsSync(reportPath) ? parseJunitXml(fs.readFileSync(reportPath, "utf8")) : []`.
   4. Sets `executed` to `collection.passed.size > 0 && cases.some((item) => item.status === "passed")`.
   5. Stores as `generated`: Calls `collection.passed.has("gen/test_properties.py")`.
   6. **If** `cases.some((item) => item.status === "failed") || !executed || (hasGenProps && …`:
      1. Sets `missing` to `!executed ? "tests" : hasGenProps && !generated ? "generated properties" : "project…`.
      2. Returns `{ ok: false, summary: `pytest did not confirm passing ${missing}`, detail: `Check PYTEST_…`.
   7. **Loops (for-of)** over `const file of testFiles`:
      1. **If** `collection.files.has(file)`:
         1. **[Opaque expression]** `continue;` (`python.ts:L1044`).
      2. Stores as `lines`: Calls `fs.readFileSync(path.join(req.ownerDir, file), "utf8").split(/\r?\n/)`.
      3. **If** `scanPythonTestDefs(lines).some((test) => !test.inactive)`:
         1. Calls `collection.dropped.add(file)`.
   8. **If** `collection.dropped.size`:
      1. Returns `{ ok: false, summary: "pytest omitted tests from the full run", detail: `Remove filters f…`.
32. Sets `summary` to `r.ok ? `Python tests passed (${totalFiles} test target${totalFiles === 1 ? "" : "s"…`.
33. **If** `cacheable && kept`:
   1. Calls `store(req.memory, kept, { ok: true, summary, detail: r.out } satisfies PythonStageCache)`.
34. Returns `{ ok: r.ok, summary, detail: r.out, cacheable }`.

<details>
<summary>Details & Provenance (`python.ts:L962-L1062`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/python.ts:962-1062` (offsets `42741..47780`, hash `e77526c561af`)

</details>

### `verifyPythonOwner` (function)

- **Inputs:** `req: VerifyRequest`
- **Contract (declared/inferred):** Asynchronously returns `Promise<StageOutcome | undefined>`

**Execution sequence:**
1. **If** `req.owner.stages.verify === "audit"`:
   1. Returns result of: Calls `auditPythonOwner(req, true)`.
2. **If** `req.owner.stages.verify !== "crosshair"`:
   1. Returns `undefined`.
3. Stores as `verifyDirs`: Calls `discoverPythonPackages(req.ownerDir)`.
4. **If** `!verifyDirs.length`:
   1. Returns `{ ok: false, summary: "no Python sources for CrossHair verification. Add a contracted fun…`.
5. Stores as `crosshairTool`: Calls `resolvePythonTool("crosshair", req.ownerDir, req.root)`.
6. **If** `!crosshairTool`:
   1. Returns `{ ok: false, summary: "CrossHair is unavailable", detail: installPythonTool("crosshair-to…`.
7. Sets `src` to `path.resolve(req.ownerDir, "src") + path.sep`.
8. Sets `sources` to `undefined`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: sources = req.srcFiles ?? (fs.existsSync(src) ? readSrc(req.root) : [….
   **On failure** (`error (error)`):
      1. Returns `{ ok: false, summary: "Cannot translate Python contracts for CrossHair", detail: error in…`.
10. Stores as `contracts`: Calls `sources.flatMap(({ file, code, python }) => python && path.resolve(req.root, file).star…`.
11. Sets `snapshot` to `new Set(contracts.map(({ file }) => file))`.
12. Sets `drift` to `(): StageOutcome | undefined => { const changed = (file: string) => ({ ok: false, s…`.
13. Sets `checkerDir` to `crosshairTool.viaUv ? path.join(req.ownerDir, ".venv") : path.dirname(path.dirname(…`.
14. Stores as `checker`: Calls `readVenvDistVersion(checkerDir, "crosshair-tool")`.
15. Stores as `solver`: Calls `readVenvDistVersion(checkerDir, "z3-solver")`.
16. Stores as `identifiable`: Calls `Boolean(checker && solver)`.
17. Stores as `{ kept, cached }`: Awaits `lookupPythonStageCache( req.root, "action", `py-verify:${req.dirPrefix}`, "py-verify-cr…`.
18. Sets `outcome` to `drift() ?? cached`.
19. **If** `outcome`:
   1. Returns `outcome`.
20. Stores as `bytecode`: Calls `runtimePycache()`.
21. Sets `locations` to `new Map<string, string>()`.
22. Sets `expected` to `new Set<string>()`.
23. Stores as `scratch`: Calls `fs.realpathSync(bytecode.path)`.
24. **Loops (for-of)** over `const { file, python } of contracts`:
   1. Stores as `target`: Calls `path.join(scratch, `vibestack_contract_${digest(file).slice(0, 16)}.py`)`.
   2. Calls `fs.writeFileSync(target, python.crosshair)`.
   3. Calls `verifyDirs.push(target)`.
   4. **Loops (for-of)** over `const [line, origin, post] of python.clauses`:
      1. Sets `key` to ``${target}:${line}``.
      2. Mutates state: Stores `key` → ``${file}:${origin}`` in `locations`.
      3. **If** `post`:
         1. Calls `expected.add(key)`.
25. Stores as `r`: Awaits `runToolStep( crosshairTool.exe, [...crosshairTool.prefix, "check", "--report_all", ...v…`.
26. **If** `!r.ok && crosshairTool.viaUv && MISSING_PYTHON_TOOL.test(r.out)`:
   1. Returns `{ ok: false, summary: "CrossHair is unavailable", detail: `${r.out}\n${installPythonTool(…`.
27. Stores as `changed`: Calls `drift()`.
28. **If** `changed`:
   1. Returns `changed`.
29. Sets `confirmed` to `0`.
30. Stores as `reports`: Calls `r.out.split(/\r?\n/).filter(Boolean).map((line) => { const match = /^(.+:\d+): (.*)$/.e…`.
31. Sets `ok` to `r.ok && confirmed > 0 && confirmed === reports.length && expected.size === 0`.
32. **Loops (for-of)** over `const key of expected`:
   1. Calls `reports.push(`${locations.get(key)}: CrossHair did not confirm this #@ ensures clause`)`.
33. **If** `!ok && !confirmed && r.ok && !expected.size`:
   1. Calls `reports.push("Add a #@ ensures clause before the first statement of a pure function in …`.
34. Stores as `detail`: Calls `reports.join("\n")`.
35. Sets `summary` to `ok ? `CrossHair confirmed ${confirmed} contract condition${confirmed === 1 ? "" : "…`.
36. **If** `ok && kept`:
   1. Calls `store(req.memory, kept, { ok: true, summary, detail } satisfies PythonStageCache)`.
37. Returns `{ ok, summary, detail, cacheable: ok && !!kept, }`.

<details>
<summary>Details & Provenance (`python.ts:L1064-L1184`, status: explained)</summary>

- Raw return type: `Promise<StageOutcome | undefined>`
- Source span: `packages/vibestack/src/targets/python.ts:1064-1184` (offsets `47782..53312`, hash `8258df8db5a5`)

</details>

### `pythonTarget` (exported value)

- **Contract (declared/inferred):** Returns `TargetBackend`

**Execution sequence:**
1. Sets `pythonTarget` to `{ id: "python", label: "Python", mode: "native-core", extensions: PY_EXTENSIONS, ma…`.

<details>
<summary>Details & Provenance (`python.ts:L1186-L1203`, status: explained)</summary>

- Raw return type: `TargetBackend`
- Source span: `packages/vibestack/src/targets/python.ts:1186-1203` (offsets `53314..53834`, hash `369d86028cbc`)

</details>
