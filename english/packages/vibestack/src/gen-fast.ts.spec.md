# gen-fast.ts

*Source: [packages/vibestack/src/gen-fast.ts](../../../../packages/vibestack/src/gen-fast.ts) · TypeScript · rev `18b17795b8dc`*

## Types & Contracts

- **`GenManifestOutput`** *(interface)* — `dir: string`, `entries: [string, string][] | null` · [gen-fast.ts:78–81](../../../../packages/vibestack/src/gen-fast.ts#L78-L81)
- **`GenManifest`** *(interface)* — `version: typeof GEN_MANIFEST_VERSION`, `key: string`, `outputs: GenManifestOutput[]` · [gen-fast.ts:83–87](../../../../packages/vibestack/src/gen-fast.ts#L83-L87)
- **`Result`** *(interface)* — `ok: boolean`, `stage: "model" | "always" | "sometimes" | "replay" | "types" | "proof" | "test…`, `summary: string`, `detail: string`, `where?: string`, `rules?: { file: string; key: string }[]` · [gen-fast.ts:89–97](../../../../packages/vibestack/src/gen-fast.ts#L89-L97)
- **`CheckManifest`** *(interface)* — `version: typeof CHECK_MANIFEST_VERSION`, `root: string`, `toolDir: string`, `envKey: string`, `includeExplore: boolean`, `toolStamps: [string, string][]`, `toolchainStamps: [string, string][]`, `watchedTrees: [string, boolean, [string, string][] | null][]`, `extraFiles: [string, string][]`, `results: Result[]`, `next: string` · [gen-fast.ts:99–111](../../../../packages/vibestack/src/gen-fast.ts#L99-L111)

## Behavior

### `ext`

Calls `path.extname(import.meta.filename)` (as `ext`).

*Source: [gen-fast.ts:40](../../../../packages/vibestack/src/gen-fast.ts#L40)*

### `digest(text)`

*Takes `text: string`.*

Returns the result of `createHash("sha256").update(text).digest("hex")`.

*Source: [gen-fast.ts:72](../../../../packages/vibestack/src/gen-fast.ts#L72)*

### `sha(parts)`

*Takes `parts: string[]`.*

Returns the result of `digest(JSON.stringify(parts))`.

*Source: [gen-fast.ts:73](../../../../packages/vibestack/src/gen-fast.ts#L73)*

### `GEN_MANIFEST_VERSION`

*Returns `3`.*

Computes `GEN_MANIFEST_VERSION` as `3`.

*Source: [gen-fast.ts:75](../../../../packages/vibestack/src/gen-fast.ts#L75)*

### `CHECK_MANIFEST_VERSION`

*Returns `3`.*

Computes `CHECK_MANIFEST_VERSION` as `3`.

*Source: [gen-fast.ts:76](../../../../packages/vibestack/src/gen-fast.ts#L76)*

### `rootFilesForLangs(langs)`

*Takes `langs: ReadonlySet<TargetLang>`; returns `string[]`.*

- Computes `files` as `new Set<string>()`.
- **For const lang of langs:**
  - **For const name of ROOT_FILES_BY_LANG[lang]:**
    - Calls `files.add(name)`.
- Returns `[...files]`.

*Source: [gen-fast.ts:113–119](../../../../packages/vibestack/src/gen-fast.ts#L113-L119)*

### `statInfo(file, follow)`

*Takes `file: string`, `follow: boolean`; returns `{ stamp: string; ctimeMs: number; isFile: boolean; isDir: boolean; isLink: boolean; } | undefined`.*

Computes `s` as `follow ? fs.statSync(file, { bigint: true, throwIfNoEntry: false }) : fs.lstatSync(…`, returns `undefined` if `s` is missing or false, and returns `{ stamp: formatStamp(s), ctimeMs: Number(s.ctimeNs) / 1e6, isFile: s.isFile(), isDir: s.i…`.

*Source: [gen-fast.ts:121–133](../../../../packages/vibestack/src/gen-fast.ts#L121-L133)*

### `stampOf(file, follow, clock?)`

*Takes `file: string`, `follow: boolean`, `clock: { maxCtimeMs: number }`; returns `string`.*

- Calls `statInfo(file, follow)` (as `info`).
- Returns `""` if `info` is missing or false.
- If `clock` and `info.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = info.ctimeMs`.
- **If** `info.isLink`:
  - Tries to returns ``l:${info.stamp}:${fs.readlinkSync(file)}``; if that fails, returns ``l:${info.stamp}``.
- Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

*Source: [gen-fast.ts:135–143](../../../../packages/vibestack/src/gen-fast.ts#L135-L143)*

### `stampEntrySafe(file, clock?)`

*Takes `file: string`, `clock: { maxCtimeMs: number }`; returns `string | undefined`.*

- Calls `statInfo(file, false)` (as `info`).
- Returns `""` if `info` is missing or false.
- If `clock` and `info.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = info.ctimeMs`.
- **If** `info.isLink`:
  - Calls `statInfo(file, true)` (as `target`).
  - Returns `undefined` if `!target?.isFile`.
  - If `clock` and `target.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = target.ctimeMs`.
  - Tries to returns ``l:${info.stamp}:${fs.readlinkSync(file)}->${fs.realpathSync(file)}:${target.stamp}``; if that fails, returns `undefined`.
- Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

*Source: [gen-fast.ts:145–160](../../../../packages/vibestack/src/gen-fast.ts#L145-L160)*

### `snapshotGenDir(dir, skipRootExtras, clock?)`

*Takes `dir: string`, `skipRootExtras: boolean`, `clock: { maxCtimeMs: number }`; returns `[string, string][] | null`.*

- Calls `statInfo(dir, false)` (as `info`).
- Returns `null` if `!info?.isDir`.
- If `clock` and `info.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = info.ctimeMs`.
- Calls `fs.readdirSync(dir).filter((name) => !skipRootExtras || (name !== "traces" && name !== …` (as `names`).
- Returns the result of `names.map((name): [string, string] => [name, stampOf(path.join(dir, name), false, clock…`.

*Source: [gen-fast.ts:162–168](../../../../packages/vibestack/src/gen-fast.ts#L162-L168)*

### `sameManifestOutputs(a, b)`

*Takes `a: GenManifestOutput[]`, `b: GenManifestOutput[]`; returns `boolean`.*

- Returns `false` if `a.length` is not `b.length`.
- **For let i = 0; i < a.length; i++:**
  - Returns `false` if `a[i].dir` is not `b[i].dir`.
  - Computes `ae` as `a[i].entries`.
  - Computes `be` as `b[i].entries`.
  - **If** `ae` is null or `be` is null:
    - Returns `false` if `ae` is not `be`.
    - Reads `continue;`.
  - Returns `false` if `!sameEntries(ae, be)`.
- Returns `true`.

*Source: [gen-fast.ts:170–180](../../../../packages/vibestack/src/gen-fast.ts#L170-L180)*

### `manifestFilesFor(ownerCfg?, activeLangs?)`

*Takes `ownerCfg: ResolvedOwnerConfig`, `activeLangs: ReadonlySet<TargetLang>`; returns `readonly string[]`.*

- Computes `langs` as `ownerCfg?.targets ?? activeLangs`.
- Returns `OWNER_MANIFEST_FILES` if `langs` is missing or false.
- Computes `files` as `new Set<string>()`.
- **For const lang of langs:**
  - Computes `manifests` as `POLYGLOT_TARGET_MANIFESTS[lang]`.
  - **If** `manifests`:
    - **For const name of manifests:**
      - Calls `files.add(name)`.
  - **Otherwise:**
    - If `lang` is "vibelang" or `lang` is "ts", calls `files.add("package.json")`.
- Returns `files.size > 0 ? [...files].sort() : OWNER_MANIFEST_FILES`.

*Source: [gen-fast.ts:182–195](../../../../packages/vibestack/src/gen-fast.ts#L182-L195)*

### `ownerConfigByDir(specConfig)`

*Takes `specConfig: ResolvedVibestackConfig["spec"]`; returns `Map<string, ResolvedOwnerConfig>`.*

- Computes `byDir` as `new Map<string, ResolvedOwnerConfig>()`.
- **For const ownerCfg of Object.values(specConfig.ownerConfigs):**
  - Saves `ownerCfg.dir` in `byDir`.
- Returns `byDir`.

*Source: [gen-fast.ts:197–203](../../../../packages/vibestack/src/gen-fast.ts#L197-L203)*

### `containerDirsOf(root, specConfig)`

*Takes `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`; returns `string[]`.*

- Computes `containers` as `new Set<string>()`.
- **For const dir of Object.values(specConfig.owners):**
  - Calls `dir.indexOf("/")` (as `slash`).
  - If `slash` exceeds `0`, calls `containers.add(dir.slice(0, slash))`.
- **For const conventional of ["apps", "packages"]:**
  - If `fs.existsSync(path.join(root, conventional))`, calls `containers.add(conventional)`.
- Returns the result of `[...containers].sort()`.

*Source: [gen-fast.ts:205–215](../../../../packages/vibestack/src/gen-fast.ts#L205-L215)*

### `hasAnyOwnerManifest(absDir, manifests)`

*Takes `absDir: string`, `manifests: readonly string[]`; returns `boolean`.*

Returns the result of `manifests.some((file) => fs.existsSync(path.join(absDir, file)))`.

*Source: [gen-fast.ts:217–219](../../../../packages/vibestack/src/gen-fast.ts#L217-L219)*

### `isUnownedConventionalDir(root, dir, specDir)`

*Takes `root: string`, `dir: string`, `specDir: string`; returns `boolean`.*

Calls `path.join(root, dir)` (as `full`), then returns `Boolean(fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()) && hasAnyOwnerManife…`.

*Source: [gen-fast.ts:221–226](../../../../packages/vibestack/src/gen-fast.ts#L221-L226)*

### `fastCodeDirs(root, specConfig)`

*Takes `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`; returns `string[]`.*

- Calls `path.join(root, specConfig.dir)` (as `specRoot`).
- Computes `claimed` as `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Computes `owners` as `new Set<string>()`.
- **If** `fs.existsSync(specRoot)`:
  - **For const name of fs.readdirSync(specRoot):**
    - If `isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig)`, reads `continue;`.
    - Calls `Object.hasOwn(specConfig.owners, name)` (as `isDeclared`).
    - **If** `isDeclared`:
      - Computes `declared` as `specConfig.owners[name]`.
      - If `declared` is missing or false, reads `continue;`.
      - Calls `path.join(root, declared)` (as `full`).
      - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, calls `owners.add(`${declared}/`)`.
      - Reads `continue;`.
    - Calls `[`apps/${name}`, `packages/${name}`].filter((dir) => !claimed.has(dir))` (as `candidates`).
    - Calls `candidates.find((dir) => isUnownedConventionalDir(root, dir, specConfig.dir))` (as `found`).
    - If `found`, calls `owners.add(`${found}/`)`.
- **For const cfg of Object.values(specConfig.ownerConfigs):**
  - If `cfg.dir` is missing or false, reads `continue;`.
  - Calls `path.join(root, cfg.dir)` (as `full`).
  - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, calls `owners.add(`${cfg.dir}/`)`.
- Returns `["", ...[...owners].sort()]`.

*Source: [gen-fast.ts:228–258](../../../../packages/vibestack/src/gen-fast.ts#L228-L258)*

### `toolDirStamps(includeLib, activeLangs, clock?)`

*Takes `includeLib: boolean`, `activeLangs: ReadonlySet<TargetLang>`, `clock: { maxCtimeMs: number }`; returns `[string, string][]`.*

- Computes `entries` as `[]`.
- **For const dir of TOOL_DIRS:**
  - Calls `path.join(import.meta.dirname, dir)` (as `full`).
  - Calls `stampOf(full, true, clock)` (as `dirStamp`).
  - If `dirStamp` is missing or false, reads `continue;`.
  - Calls `entries.push([`dir:${dir}`, dirStamp])`.
  - **For const name of fs.readdirSync(full).sort():**
    - If `!name.endsWith(ext)`, reads `continue;`.
    - Computes `rel` as `dir ? `${dir}/${name}` : name`.
    - If `rel` is `selftest${ext}` or `rel` is `remote-cache${ext}`, reads `continue;`.
    - Computes `requiredLangs` as `POLYGLOT_TOOL_FILES[rel]`.
    - If `requiredLangs` and `!requiredLangs.some((lang) => activeLangs.has(lang))`, reads `continue;`.
    - Calls `entries.push([rel, stampOf(path.join(full, name), true, clock)])`.
- Calls `path.join(import.meta.dirname, "std")` (as `stdDir`).
- **If** `fs.existsSync(stdDir)`:
  - Calls `entries.push(["dir:std", stampOf(stdDir, true, clock)])`.
  - **For const name of fs.readdirSync(stdDir, { recursive: true, encodin…:**
    - Calls `entries.push([`std/${name}`, stampOf(path.join(stdDir, name), true, clock)])`.
- **If** `includeLib`:
  - Calls `path.join(import.meta.dirname, "proof", "lib.dfy")` (as `lib`).
  - Calls `entries.push(["proof/lib.dfy", stampOf(lib, true, clock)])`.
- Returns `entries`.

*Source: [gen-fast.ts:260–288](../../../../packages/vibestack/src/gen-fast.ts#L260-L288)*

### `findPackageDir(realExe, pkgName, scopeDir?)`

*Takes `realExe: string`, `pkgName: string`, `scopeDir: string`; returns `{ dir: string; pkg?: Record<string, unknown>; } | undefined`.*

- Calls `path.dirname(realExe)` (as `binDir`).
- Computes `direct` as `scopeDir ? path.resolve(binDir, "..", scopeDir, pkgName.split("/")[1], "package.jso…`.
- **If** `fs.existsSync(direct)`:
  - **Tries the following:**
    - Calls `fs.realpathSync(path.dirname(direct))` (as `dir`).
    - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))` (as `pkg`).
    - Returns `{ dir, pkg }`.
    **On failure:** handles it with ``.
- **For let dir = binDir; dir !== path.dirname(dir); dir = path.dirname(dir):**
  - Calls `path.join(dir, "package.json")` (as `candidate`).
  - If `!fs.existsSync(candidate)`, reads `continue;`.
  - **Tries the following:**
    - Calls `JSON.parse(fs.readFileSync(candidate, "utf8"))` (as `pkg`).
    - Returns `{ dir, pkg }` if `pkg.name` is `pkgName`.
    **On failure:** handles it with ``.
- Returns `undefined`.

*Source: [gen-fast.ts:290–311](../../../../packages/vibestack/src/gen-fast.ts#L290-L311)*

### `quintFastStamps(root, clock?)`

*Takes `root: string`, `clock: { maxCtimeMs: number }`; returns `string[] | undefined`.*

- Calls `findBin("quint", root)` (as `exe`).
- Returns `undefined` if `exe` is missing or false.
- Calls `stampOf(exe, false, clock)` (as `exeStamp`).
- Returns `undefined` if `exeStamp` is missing or false.
- Computes `realExe` as `undefined`.
- Tries to updates `realExe = fs.realpathSync(exe)`; if that fails, returns `undefined`.
- Calls `stampOf(realExe, true, clock)` (as `realStamp`).
- Returns `undefined` if `realStamp` is missing or false.
- Computes `stamps` as `[ exe, exeStamp, realExe, realStamp, process.execPath, process.version, process.pla…`.
- Calls `findPackageDir(realExe, "@informalsystems/quint", "@informalsystems")` (as `found`).
- **If** `found`:
  - Calls `path.join(found.dir, "package.json")` (as `manifestPath`).
  - Calls `stamps.push(manifestPath, stampOf(manifestPath, true, clock))`.
  - Computes `binField` as `found.pkg?.bin`.
  - Computes `binEntry` as `typeof binField === "string" ? binField : binField?.quint`.
  - **If** `binEntry` is a string:
    - Calls `path.resolve(found.dir, binEntry)` (as `entry`).
    - Calls `stamps.push(entry, stampOf(entry, true, clock))`.
  - Calls `path.join(found.dir, "dist", "src", "cliCommands.js")` (as `cliCommands`).
  - Calls `stamps.push(cliCommands, stampOf(cliCommands, true, clock))`.
  - Calls `path.join(found.dir, "dist", "src", "rust", "binaryManager.js")` (as `binaryManager`).
  - Calls `stamps.push(binaryManager, stampOf(binaryManager, true, clock))`.
- **For let dir = path.dirname(exe); dir !== path.dirname(dir); dir = path.dirname(dir):**
  - Computes `modYaml` as `path.basename(dir) === "node_modules" ? path.join(dir, ".modules.yaml") : path.join…`.
  - **If** `fs.existsSync(modYaml)`:
    - Calls `stamps.push(modYaml, stampOf(modYaml, true, clock))`.
    - Reads `break;`.
- **For let dir = path.resolve(root); dir !== path.dirname(dir); dir = path.dirname(dir):**
  - Calls `path.join(dir, "pnpm-lock.yaml")` (as `lock`).
  - **If** `fs.existsSync(lock)`:
    - Calls `stamps.push(lock, stampOf(lock, true, clock))`.
    - Reads `break;`.
- Returns `stamps`.

*Source: [gen-fast.ts:313–352](../../../../packages/vibestack/src/gen-fast.ts#L313-L352)*

### `lscFastStamps(root, clock?)`

*Takes `root: string`, `clock: { maxCtimeMs: number }`; returns `[string, string][] | undefined`.*

- Calls `findBin("lsc", root)` (as `exe`).
- Returns `[["lsc", ""]]` if `exe` is missing or false.
- Computes `entries` as `[["lsc:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- **Tries the following:**
  - Calls `fs.realpathSync(exe)` (as `realExe`).
  - Calls `entries.push(["lsc:real", `${realExe}|${stampOf(realExe, true, clock)}`])`.
  - Calls `findPackageDir(realExe, "lemmascript")` (as `found`).
  - Returns `undefined` if `found` is missing or false.
  - Calls `path.join(found.dir, "package.json")` (as `pkgPath`).
  - Calls `entries.push(["lsc:pkg", stampOf(pkgPath, true, clock)])`.
  - Calls `path.join(found.dir, "tools", "dist")` (as `distDir`).
  - Calls `entries.push(["lsc:dist-dir", stampOf(distDir, true, clock)])`.
  - **For const name of fs.readdirSync(distDir).filter((f) => f.endsWith(…:**
    - Calls `entries.push([`lsc:dist/${name}`, stampOf(path.join(distDir, name), true, clock)])`.
  **On failure:**
    - Returns `undefined`.
- Returns `entries`.

*Source: [gen-fast.ts:354–374](../../../../packages/vibestack/src/gen-fast.ts#L354-L374)*

### `findPlaywrightCoreDir(root)`

*Takes `root: string`; returns `string | undefined`.*

- **Tries the following:**
  - Calls `createRequire(import.meta.url)` (as `req`).
  - Calls `req.resolve("playwright/package.json")` (as `pwPkg`).
  - Returns the result of `path.dirname(createRequire(pwPkg).resolve("playwright-core"))`.
  **On failure:** handles it with ``.
- **For let dir = path.resolve(root); ; dir = path.dirname(dir):**
  - Calls `path.join(dir, "node_modules", "playwright-core")` (as `candidate`).
  - Returns `candidate` if `fs.existsSync(path.join(candidate, "browsers.json"))`.
  - Returns `undefined` if `dir` is `path.dirname(dir)`.

*Source: [gen-fast.ts:376–387](../../../../packages/vibestack/src/gen-fast.ts#L376-L387)*

### `chromiumFastStamps(root, clock?)`

*Takes `root: string`, `clock: { maxCtimeMs: number }`; returns `[string, string][]`.*

- Computes `entries` as `[]`.
- Computes `chrome` as `process.env.CHROME`.
- If `chrome`, calls `entries.push(["chrome:env", `${chrome}|${stampOf(chrome, true, clock)}`])`.
- Calls `findPlaywrightCoreDir(root)` (as `pwCoreDir`).
- **If** `pwCoreDir`:
  - Calls `path.join(pwCoreDir, "browsers.json")` (as `browsers`).
  - Calls `entries.push(["pw:browsers.json", `${browsers}|${stampOf(browsers, true, clock)}`])`.
- Computes `envBrowsers` as `process.env.PLAYWRIGHT_BROWSERS_PATH`.
- Computes `cacheBase` as `envBrowsers === "0" ? (pwCoreDir ? path.join(pwCoreDir, ".local-browsers") : "") : …`.
- Calls `entries.push(["pw:cache", `${cacheBase}|${cacheBase ? stampOf(cacheBase, true, clock) :…`.
- **If** `cacheBase` and `fs.existsSync(cacheBase)`:
  - **Tries the following:**
    - **For const name of fs.readdirSync(cacheBase).filter((n) => n.startsW…:**
      - Calls `entries.push([`pw:${name}`, stampOf(path.join(cacheBase, name), true, clock)])`.
    **On failure:** handles it with ``.
- Returns `entries`.

*Source: [gen-fast.ts:389–415](../../../../packages/vibestack/src/gen-fast.ts#L389-L415)*

### `wrapperDotnet(file)`

*Takes `file: string`; returns `string | undefined`.*

- **Tries the following:**
  - Calls `fs.statSync(file)` (as `st`).
  - Returns `undefined` if `!st.isFile()` or `st.size` exceeds `8192`.
  - Calls `fs.readFileSync(file, "utf8")` (as `text`).
  - Calls `text.match(/(?:^|[\s"'=])((?:\/|[A-Za-z]:[\\/])[^\s"'`]*?dotnet(?:\.exe)?)(?=[\s"'`]|$)…` (as `match`).
  - Returns `match?.[1]`.
  **On failure:**
    - Returns `undefined`.

*Source: [gen-fast.ts:417–427](../../../../packages/vibestack/src/gen-fast.ts#L417-L427)*

### `dafnyFastStamps(_root, clock?)`

*Takes `_root: string`, `clock: { maxCtimeMs: number }`; returns `[string, string][]`.*

- Calls `findDafny()` (as `exe`).
- Returns `[["dafny", ""]]` if `exe` is missing or false.
- Computes `entries` as `[["dafny:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- **Tries the following:**
  - Calls `fs.realpathSync(exe)` (as `realExe`).
  - Calls `entries.push(["dafny:real", `${realExe}|${stampOf(realExe, true, clock)}`])`.
  - Calls `path.dirname(realExe)` (as `dir`).
  - Calls `path.join(dir, "Dafny.dll")` (as `dll`).
  - Calls `fs.existsSync(dll)` (as `hasDll`).
  - If `hasDll`, calls `entries.push(["dafny:dll", stampOf(dll, true, clock)])`.
  - Calls `path.resolve(dir, "..", "libexec", "Dafny.dll")` (as `libexecDll`).
  - Calls `fs.existsSync(libexecDll)` (as `hasLibexec`).
  - If `hasLibexec`, calls `entries.push(["dafny:libexec", stampOf(libexecDll, true, clock)])`.
  - Computes `dotnet` as `wrapperDotnet(exe) ?? wrapperDotnet(realExe) ?? ((hasDll || hasLibexec) ? onPath("d…`.
  - If `dotnet`, calls `entries.push(["dafny:dotnet", `${dotnet}|${stampOf(dotnet, true, clock)}`])`.
  - Computes `preferredZ3` as `(name: string) => name.includes("4.12.1") ? 0 : name.includes("4.8.5") ? 1 : 2`.
  - Calls `[dir, path.resolve(dir, "..", "libexec")] .map((d) => path.join(d, "z3", "bin")) .filte…` (as `bundledZ3`).
  - Calls `path.join(path.dirname(exe), process.platform === "win32" ? "z3.exe" : "z3")` (as `besideZ3`).
  - Calls `(() => { if (!fs.statSync(besideZ3, { throwIfNoEntry: false })?.isFile()) return false;…` (as `besideOk`).
  - Calls `[...bundledZ3, ...(besideOk ? [besideZ3] : []), ...(onPath("z3") ? [onPath("z3")!] : []…` (as `z3`).
  - If `z3`, calls `entries.push(["dafny:z3", `${z3}|${stampOf(z3, true, clock)}`])`.
  **On failure:**
    - Calls `entries.push(["dafny:real", ""])`.
- Returns `entries`.

*Source: [gen-fast.ts:429–464](../../../../packages/vibestack/src/gen-fast.ts#L429-L464)*

### `evaluatorFastStamps(clock?)`

*Takes `clock: { maxCtimeMs: number }`; returns `[string, string][]`.*

- Computes `home` as `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
- Returns `[["quint-home", home]]` if `!path.isAbsolute(home)`.
- Calls `stampOf(home, false, clock)` (as `homeStamp`).
- Returns `[["quint-home", ""]]` if `homeStamp` is missing or false.
- Computes `entries` as `[["quint-home", `${home}|${homeStamp}`]]`.
- **Tries the following:**
  - Computes `binary` as `process.platform === "win32" ? "quint_evaluator.exe" : "quint_evaluator"`.
  - **For const name of fs.readdirSync(home).filter((n) => n.startsWith("…:**
    - Calls `entries.push([`quint-eval:${name}`, stampOf(path.join(home, name, binary), true, clock)…`.
  **On failure:** handles it with ``.
- Returns `entries`.

*Source: [gen-fast.ts:466–479](../../../../packages/vibestack/src/gen-fast.ts#L466-L479)*

### `binFastStamp(name, root, clock?)`

*Takes `name: string`, `root: string`, `clock: { maxCtimeMs: number }`; returns `[string, string]`.*

- Calls `findBin(name, root)` (as `exe`).
- Returns `[`bin:${name}`, ""]` if `exe` is missing or false.
- Computes `real` as `""`.
- Tries to updates `real = fs.realpathSync(exe)`; if that fails, handles it with ``.
- Returns `[`bin:${name}`, `${exe}|${stampOf(exe, false, clock)}|${real}|${real ? stampOf(real, true…`.

*Source: [gen-fast.ts:481–487](../../../../packages/vibestack/src/gen-fast.ts#L481-L487)*

### `specFileStamps(root, specConfig, clock?)`

*Takes `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`, `clock: { maxCtimeMs: number }`; returns `[string, string][] | undefined`.*

- Calls `path.join(root, specConfig.dir)` (as `dir`).
- Calls `statInfo(dir, false)` (as `rootInfo`).
- Returns `undefined` if `rootInfo` is missing or false or `rootInfo.isLink` or `rootInfo.isDir` is missing or false.
- If `clock` and `rootInfo.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Computes `entries` as `[]`.
- Computes `stack` as `[dir]`.
- **For stack.length:**
  - Calls `stack.pop()` (as `folder`).
  - **For const item of fs.readdirSync(folder, { withFileTypes: true }):**
    - Calls `path.join(folder, item.name)` (as `full`).
    - Calls `path.relative(root, full).replaceAll(path.sep, "/")` (as `rel`).
    - If `isExcludedSpecPath(rel, specConfig)`, reads `continue;`.
    - Returns `undefined` if `item.isSymbolicLink()`.
    - **If** `item.isDirectory()`:
      - Calls `stack.push(full)`.
    - **Otherwise:**
      - If `item.isFile()` and `item.name.endsWith(".md")`, calls `entries.push([rel, stampOf(full, false, clock)])`.
- Returns `undefined` if `entries.length` is missing or false.
- Calls `entries.sort((a, b) => a[0].localeCompare(b[0]))`.
- Returns `entries`.

*Source: [gen-fast.ts:489–510](../../../../packages/vibestack/src/gen-fast.ts#L489-L510)*

### `containerStamps(root, specConfig, activeLangs, clock?)`

*Takes `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`, `activeLangs: ReadonlySet<TargetLang>`, `clock: { maxCtimeMs: number }`; returns `[string, string][]`.*

- Computes `out` as `[]`.
- Calls `ownerConfigByDir(specConfig)` (as `byDir`).
- Computes `candidates` as `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- **For const container of containerDirsOf(root, specConfig):**
  - Calls `path.join(root, container)` (as `dir`).
  - **If** `!fs.existsSync(dir)`:
    - Calls `out.push([container, ""])`.
    - Reads `continue;`.
  - Calls `out.push([container, stampOf(dir, false, clock)])`.
  - **Tries the following:**
    - **For const item of fs.readdirSync(dir, { withFileTypes: true }).sort…:**
      - If `!item.isDirectory()` or `SKIP_DIRS` already contains `item.name`, reads `continue;`.
      - Calls `candidates.add(`${container}/${item.name}`)`.
    **On failure:** handles it with ``.
- **For const rel of [...candidates].sort():**
  - Calls `manifestFilesFor(byDir.get(rel), activeLangs)` (as `manifests`).
  - **For const file of manifests:**
    - Calls `out.push([`${rel}/${file}`, stampOf(path.join(root, rel, file), true, clock)])`.
  - Calls `out.push([`${rel}/${specConfig.dir}`, stampOf(path.join(root, rel, specConfig.dir), fal…`.
- Returns `out`.

*Source: [gen-fast.ts:512–540](../../../../packages/vibestack/src/gen-fast.ts#L512-L540)*

### `genManifestInputs(root)`

*Takes `root: string`; returns `{ key: string; dirs: string[]; maxCtimeMs: number; } | undefined`.*

- Computes `clock` as `{ maxCtimeMs: 0 }`.
- Calls `quintFastStamps(root, clock)` (as `quintStamps`).
- Returns `undefined` if `quintStamps` is missing or false.
- Calls `loadConfig(root)` (as `config`).
- Calls `specFileStamps(root, config.spec, clock)` (as `specStamps`).
- Returns `undefined` if `specStamps` is missing or false.
- Calls `fastCodeDirs(root, config.spec)` (as `dirs`).
- Calls `activeTargetOwners(root, config, dirs)` (as `{ langs }`).
- Calls `ownerConfigByDir(config.spec)` (as `byDir`).
- Computes `ownerStamps` as `[]`.
- **For const dir of dirs:**
  - Calls `dir.replace(/\/+$/, "")` (as `cleanDir`).
  - Computes `ownerCfg` as `cleanDir ? byDir.get(cleanDir) : config.rootOwner`.
  - **For const file of manifestFilesFor(ownerCfg, langs):**
    - Calls `ownerStamps.push([`${dir}${file}`, stampOf(path.join(root, dir, file), true, clock)])`.
  - **If** `langs` already contains `"rust"`:
    - **For const member of [...cargoWorkspaceMemberDirs(path.join(root, dir)…:**
      - Calls `path.join(root, dir, member, "Cargo.toml")` (as `file`).
      - Calls `ownerStamps.push([path.relative(root, file), stampOf(file, true, clock)])`.
- Calls `toolDirStamps(false, langs, clock)` (as `tools`).
- Calls `containerStamps(root, config.spec, langs, clock)` (as `containers`).
- Calls `rootFilesForLangs(langs)` (as `rootFiles`).
- Computes `configStamps` as `[ ["vibestack.json", stampOf(path.join(root, "vibestack.json"), true, clock)], ...r…`.
- Calls `sha( "gen-manifest-v3", import.meta.dirname, JSON.stringify(tools), JSON.stringify(quin…` (as `key`).
- Returns `{ key, dirs, maxCtimeMs: clock.maxCtimeMs }`.

*Source: [gen-fast.ts:542–587](../../../../packages/vibestack/src/gen-fast.ts#L542-L587)*

### `writeGenManifest(root, beforeKey, startedAtMs)`

*Takes `root: string`, `beforeKey: string`, `startedAtMs: number`.*

- **Tries the following:**
  - Calls `genManifestInputs(root)` (as `after`).
  - Returns if `after` is missing or false or `after.key` is not `beforeKey` or `after.maxCtimeMs` is at least `startedAtMs`.
  - Computes `clock` as `{ maxCtimeMs: 0 }`.
  - Calls `after.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), di…` (as `outputs`).
  - Calls `path.join(cacheDirectory(root), "gen-manifest.json")` (as `manifestPath`).
  - Computes `manifest` as `{ version: GEN_MANIFEST_VERSION, key: after.key, outputs }`.
  - Calls `writeWhole(manifestPath, JSON.stringify(manifest))`.
  **On failure:** handles it with ``.

*Source: [gen-fast.ts:589–599](../../../../packages/vibestack/src/gen-fast.ts#L589-L599)*

### `tryFastGen(root)`

*Takes `root: string`; returns `boolean`.*

- Computes `cacheDir` as `undefined`.
- Tries to updates `cacheDir = cacheDirectory(root)`; if that fails, returns `false`.
- Calls `path.join(cacheDir, "gen-manifest.json")` (as `manifestPath`).
- Returns `false` if `!fs.existsSync(manifestPath)`.
- Calls `path.join(cacheDir, "lock")` (as `lockFile`).
- Calls `tryLock(lockFile)` (as `release`).
- Returns `false` if `release` is a number.
- **Tries the following:**
  - Calls `genManifestInputs(root)` (as `before`).
  - Returns `false` if `before` is missing or false or `before.maxCtimeMs` is at least `performance.timeOrigin`.
  - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))` (as `saved`).
  - Returns `false` if `saved.version` is not `GEN_MANIFEST_VERSION` or `saved.key` is not `before.key` or `!Array.isArray(saved.outputs)`.
  - Computes `outClock` as `{ maxCtimeMs: 0 }`.
  - Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…` (as `actual`).
  - Returns `false` if `outClock.maxCtimeMs` is at least `performance.timeOrigin`.
  - Returns the result of `sameManifestOutputs(saved.outputs, actual)`.
  **On failure:**
    - Returns `false`.
  **Always afterwards:** calls `release()`.

*Source: [gen-fast.ts:601–623](../../../../packages/vibestack/src/gen-fast.ts#L601-L623)*

### `snapshotTree(dir, recursive, skipNames, clock?)`

*Takes `dir: string`, `recursive: boolean`, `skipNames: ReadonlySet<string>`, `clock: { maxCtimeMs: number }`; returns `[string, string][] | null | undefined`.*

- Calls `statInfo(dir, false)` (as `rootInfo`).
- Returns `null` if `rootInfo` is missing or false.
- Returns `undefined` if `rootInfo.isLink` or `rootInfo.isDir` is missing or false.
- If `clock` and `rootInfo.ctimeMs` exceeds `clock.maxCtimeMs`, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Computes `entries` as `[]`.
- Computes `walk` as `(folder: string, prefix: string): boolean => { for (const item of fs.readdirSync(fo…`.
- Returns `walk(dir, "") ? entries : undefined`.

*Source: [gen-fast.ts:625–650](../../../../packages/vibestack/src/gen-fast.ts#L625-L650)*

### `skipSetFor(dir, root)`

*Takes `dir: string`, `root: string`; returns `ReadonlySet<string>`.*

Returns `SKIP_ROOT_GEN` if `dir` is `path.join(root, "gen")`, returns `SKIP_PROOF_SHARED` if `dir` is `path.join(root, "gen", "proof")`, and returns `SKIP_NONE`.

*Source: [gen-fast.ts:656–660](../../../../packages/vibestack/src/gen-fast.ts#L656-L660)*

### `checkEnvKey(frozen)`

*Takes `frozen: boolean`; returns `string`.*

Returns the result of `sha( frozen ? "frozen" : "normal", process.execPath, process.version, process.platform,…`.

*Source: [gen-fast.ts:662–671](../../../../packages/vibestack/src/gen-fast.ts#L662-L671)*

### `hasRootOwnedSpec(root, specConfig)`

*Takes `root: string`, `specConfig: ResolvedVibestackConfig["spec"]`; returns `boolean`.*

- Calls `path.join(root, specConfig.dir)` (as `specRoot`).
- Returns `false` if `!fs.existsSync(specRoot)`.
- Computes `claimed` as `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- **For const item of fs.readdirSync(specRoot, { withFileTypes: true }):**
  - If `isExcludedSpecPath(`${specConfig.dir}/${item.name}`, specConfig)`, reads `continue;`.
  - Returns `true` if `item.isFile()` and `item.name.endsWith(".md")`.
  - **If** `item.isDirectory()`:
    - **If** `Object.hasOwn(specConfig.owners, item.name)`:
      - Returns `true` if `!specConfig.owners[item.name]`.
      - Reads `continue;`.
    - Calls `[`apps/${item.name}`, `packages/${item.name}`].some( (dir) => !claimed.has(dir) && isUn…` (as `hasConventional`).
    - Returns `true` if `hasConventional` is missing or false.
- Returns `false`.

*Source: [gen-fast.ts:673–692](../../../../packages/vibestack/src/gen-fast.ts#L673-L692)*

### `hasSrcIndexHtml(dir)`

*Takes `dir: string`; returns `boolean`.*

- Calls `path.join(dir, "src")` (as `srcDir`).
- Returns `false` if `!fs.existsSync(srcDir)`.
- Computes `stack` as `[srcDir]`.
- **For stack.length:**
  - Calls `stack.pop()` (as `current`).
  - Computes `items` as `undefined`.
  - Tries to updates `items = fs.readdirSync(current, { withFileTypes: true })`; if that fails, reads `continue;`.
  - **For const item of items:**
    - Returns `true` if `item.isFile()` and `item.name` is "index.html".
    - If `item.isDirectory()` and `SKIP_DIRS` does not contain `item.name`, calls `stack.push(path.join(current, item.name))`.
- Returns `false`.

*Source: [gen-fast.ts:694–708](../../../../packages/vibestack/src/gen-fast.ts#L694-L708)*

### `ownerHasExploreSetup(ownerDir, owner)`

*Takes `ownerDir: string`, `owner: ResolvedOwnerConfig`; returns `boolean`.*

- Returns `false` if `owner.stages.explore` is "skip".
- Returns `true` if `owner.explore?.command` or `owner.explore?.url` or `owner.explore?.page`.
- Returns `true` if `fs.existsSync(path.join(ownerDir, "index.html"))`.
- Returns `true` if `fs.existsSync(path.join(ownerDir, "test", "bombadil.ts"))` or `fs.existsSync(path.join(ownerDir, "tests", "bombadil.ts"))`.
- Returns `true` if `hasSrcIndexHtml(ownerDir)`.
- If `owner.lang` is not "vibelang" and `owner.lang` is not "ts", returns the result of `NON_TS_PAGE_CANDIDATES.some((rel) => fs.existsSync(path.join(ownerDir, rel)))`.
- Returns `false`.

*Source: [gen-fast.ts:710–720](../../../../packages/vibestack/src/gen-fast.ts#L710-L720)*

### `activeTargetOwners(root, config, knownDirs?)`

*Takes `root: string`, `config: ResolvedVibestackConfig`, `knownDirs: readonly string[]`; returns `{ langs: Set<TargetLang>; owners: { lang: TargetLang; relDir: string; absDir: string; }[]; hasExplore: boolean; }`.*

- Computes `langs` as `new Set<TargetLang>()`.
- Computes `owners` as `[]`.
- Computes `seen` as `new Set<string>()`.
- Computes `hasExplore` as `false`.
- Computes `record` as `(lang: TargetLang, relDir: string) => { langs.add(lang); const key = `${lang}\0${re…`.
- Calls `Object.values(config.spec.ownerConfigs)` (as `declared`).
- Calls `ownerConfigByDir(config.spec)` (as `byDir`).
- Calls `declared.some((owner) => owner.dir === "")` (as `hasExplicitRoot`).
- Calls `hasAnyOwnerManifest(root, manifestFilesFor(config.rootOwner))` (as `hasRootManifest`).
- Calls `hasRootOwnedSpec(root, config.spec)` (as `hasRootSpec`).
- **For const owner of declared:**
  - Computes `ownerDir` as `owner.dir ? path.join(root, owner.dir) : root`.
  - If `hasExplore` is missing or false and `ownerHasExploreSetup(ownerDir, owner)`, updates `hasExplore = true`.
  - **For const lang of owner.targets:**
    - Calls `record(lang, owner.dir)`.
- **For const dir of knownDirs ?? fastCodeDirs(root, config.spec):**
  - Calls `dir.replace(/\/+$/, "")` (as `cleanDir`).
  - If `cleanDir` is missing or false or `byDir` already contains `cleanDir`, reads `continue;`.
  - Calls `ownerConfigFor(root, dir)` (as `ownerCfg`).
  - If `hasExplore` is missing or false and `ownerHasExploreSetup(path.join(root, cleanDir), ownerCfg)`, updates `hasExplore = true`.
  - **For const lang of ownerCfg.targets:**
    - Calls `record(lang, cleanDir)`.
- **If** `declared` is empty or `hasExplicitRoot` or `hasRootSpec` or `hasRootManifest`:
  - **If** `declared` is empty:
    - Calls `detectOwnerLang(root)` (as `detected`).
    - If `detected`, calls `record(detected, "")`.
  - If `hasExplore` is missing or false and `ownerHasExploreSetup(root, config.rootOwner)`, updates `hasExplore = true`.
  - **For const lang of config.rootOwner.targets:**
    - Calls `record(lang, "")`.
- Returns `{ langs, owners, hasExplore }`.

*Source: [gen-fast.ts:722–766](../../../../packages/vibestack/src/gen-fast.ts#L722-L766)*

### `collectToolchainStamps(root, includeExplore, active, clock?)`

*Takes `root: string`, `includeExplore: boolean`, `active: ReturnType<typeof activeTargetOwners>`, `clock: { maxCtimeMs: number }`; returns `[string, string][] | undefined`.*

- Calls `quintFastStamps(root, clock)` (as `quint`).
- Returns `undefined` if `quint` is missing or false.
- Computes `{ langs, owners, hasExplore }` as `active`.
- Calls `langs.has("vibelang")` (as `hasVibelang`).
- Computes `hasTsLike` as `hasVibelang || langs.has("ts")`.
- Computes `entries` as `[ ["quint", sha(...quint)], ["workspace:members", sha(...workspaceMemberDirs(root))…`.
- **If** `hasTsLike`:
  - Calls `lscFastStamps(root, clock)` (as `lsc`).
  - Returns `undefined` if `lsc` is missing or false.
  - Calls `entries.push(...lsc)`.
- Calls `entries.push(...dafnyFastStamps(root, clock))`.
- If `hasVibelang`, calls `entries.push(binFastStamp("vibelang", root, clock))`.
- If `hasTsLike`, calls `entries.push(binFastStamp("tsc", root, clock))`.
- If `includeExplore` and `hasExplore`, calls `entries.push(["page:environment", pageEnvironment()], binFastStamp("bombadil", root, cl…`.
- **For const { lang, relDir, absDir } of owners.sort((a, b) => a.lang.localeCompare(b.lang…:**
  - If `!POLYGLOT_TARGET_MANIFESTS[lang]` or `!fs.existsSync(absDir)`, reads `continue;`.
  - Calls `entries.push([`target:${lang}:${relDir || "."}:environment`, targetEnvironment(lang)])`.
  - Calls `collectTargetFastStamps(lang, absDir, root, clock)` (as `stamps`).
  - **For const [k, v] of stamps:**
    - Calls `entries.push([`target:${lang}:${relDir || "."}:${k}`, v])`.
- Returns `entries`.

*Source: [gen-fast.ts:768–809](../../../../packages/vibestack/src/gen-fast.ts#L768-L809)*

### `collectWatchedTargets(root, dirs, specConfig, workspaceDepDirs, activeLangs)`

*Takes `root: string`, `dirs: readonly string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: readonly string[]`, `activeLangs: ReadonlySet<TargetLang>`; returns `{ trees: [string, boolean][]; extra: string[]; }`.*

- Computes `specDir` as `specConfig.dir`.
- Calls `ownerConfigByDir(specConfig)` (as `byDir`).
- Calls `containerDirsOf(root, specConfig)` (as `containers`).
- Computes `containerSet` as `new Set(containers)`.
- Computes `hasCargoLang` as `activeLangs.has("rust") || activeLangs.has("solana")`.
- Computes `hasTsLike` as `activeLangs.has("vibelang") || activeLangs.has("ts")`.
- Computes `trees` as `[]`.
- Computes `seenTrees` as `new Set<string>()`.
- Computes `addTree` as `(dir: string, recursive: boolean) => { const abs = path.resolve(dir); const key = `…`.
- Computes `extra` as `[]`.
- Computes `seenExtra` as `new Set<string>()`.
- Computes `addExtra` as `(file: string) => { const abs = path.resolve(file); if (!seenExtra.has(abs)) { seen…`.
- Calls `addTree(root, false)`.
- **For const container of containers:**
  - Calls `addTree(path.join(root, container), false)`.
- Calls `addTree(path.join(root, specDir), true)`.
- Calls `addTree(path.join(root, "prototype"), true)`.
- Calls `addTree(path.join(root, "gen"), true)`.
- Calls `addTree(path.join(root, "gen", "proof"), true)`.
- Computes `rootSpecTop` as `specDir.split("/")[0]`.
- Computes `declaredOwnerDirs` as `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- **For const dir of dirs:**
  - Calls `path.join(root, dir)` (as `base`).
  - Calls `addTree(base, false)`.
  - Calls `addExtra(path.join(base, "test", "__traces__", "bombadil"))`.
  - If `dir`, calls `addTree(path.join(base, "gen"), true)`.
  - **If** `fs.existsSync(base)`:
    - Computes `cargoMembers` as `hasCargoLang ? cargoWorkspaceMemberDirs(base) : new Set<string>()`.
    - **For const item of fs.readdirSync(base, { withFileTypes: true }).sor…:**
      - If `!item.isDirectory()` or `SKIP_DIRS` already contains `item.name` or `item.name` is "gen", reads `continue;`.
      - If `dir` is missing or false and `containerSet` already contains `item.name` or `item.name` is `rootSpecTop`, reads `continue;`.
      - Computes `relFromRoot` as `dir ? `${dir}${item.name}` : item.name`.
      - Computes `isCargoMember` as `cargoMembers.has(item.name) && !declaredOwnerDirs.has(relFromRoot) && !fs.existsSyn…`.
      - If `isCargoMember` is missing or false and `hasAnyOwnerManifest(path.join(base, item.name))`, reads `continue;`.
      - Calls `addTree(path.join(base, item.name), true)`.
- Computes `ownerCandidates` as `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- **For const container of containers:**
  - Calls `path.join(root, container)` (as `dir`).
  - If `!fs.existsSync(dir)`, reads `continue;`.
  - **For const item of fs.readdirSync(dir, { withFileTypes: true }).sort…:**
    - If `!item.isDirectory()` or `SKIP_DIRS` already contains `item.name`, reads `continue;`.
    - Calls `ownerCandidates.add(`${container}/${item.name}`)`.
- **For const candidate of [...ownerCandidates].sort():**
  - **For const file of manifestFilesFor(byDir.get(candidate), activeLang…:**
    - Calls `addExtra(path.join(root, candidate, file))`.
  - Calls `addExtra(path.join(root, candidate, specDir))`.
- Calls `path.resolve(root)` (as `absRoot`).
- **For const dep of [...new Set(workspaceDepDirs)].sort():**
  - Calls `path.resolve(dep)` (as `absDep`).
  - If `absDep` is not `absRoot`, calls `addTree(absDep, true)`.
- Calls `rootFilesForLangs(activeLangs)` (as `rootFiles`).
- **For let up = path.resolve(root); ; up = path.dirname(up):**
  - **For const name of rootFiles:**
    - Calls `addExtra(path.join(up, name))`.
  - If `hasTsLike`, calls `addExtra(path.join(up, "node_modules", ".modules.yaml"))`.
  - If `fs.existsSync(path.join(up, ".git"))` or `up` is `path.dirname(up)`, reads `break;`.
- Returns `{ trees, extra }`.

*Source: [gen-fast.ts:811–895](../../../../packages/vibestack/src/gen-fast.ts#L811-L895)*

### `isOutputTree(dir, realRoot)`

*Takes `dir: string`, `realRoot: string`; returns `boolean`.*

Calls `path.relative(realRoot, dir).split(path.sep)` (as `rel`), then returns `rel[0] === "gen" || rel.at(-1) === "gen"`.

*Source: [gen-fast.ts:897–900](../../../../packages/vibestack/src/gen-fast.ts#L897-L900)*

### `writeCheckManifest(root, dirs, specConfig, workspaceDepDirs, results, next, checkStartedAtMs, extraObservedFiles, includeExplore, frozen)`

*Takes `root: string`, `dirs: readonly string[]`, `specConfig: ResolvedVibestackConfig["spec"]`, `workspaceDepDirs: readonly string[]`, `results: Result[]`, `next: string`, `checkStartedAtMs: number`, `extraObservedFiles: readonly string[]`, `includeExplore: boolean`, `frozen: boolean`.*

- Returns if `process.env.VIBESTACK_NO_CHECK_MANIFEST`.
- **Tries the following:**
  - Calls `fs.realpathSync(root)` (as `realRoot`).
  - Calls `loadConfig(realRoot)` (as `config`).
  - Calls `activeTargetOwners(realRoot, config, dirs)` (as `active`).
  - Computes `clock` as `{ maxCtimeMs: 0 }`.
  - Calls `toolDirStamps(true, active.langs, clock)` (as `toolStamps`).
  - Calls `collectToolchainStamps(realRoot, includeExplore, active, clock)` (as `toolchainStamps`).
  - Returns if `toolchainStamps` is missing or false.
  - Calls `collectWatchedTargets(realRoot, dirs, specConfig, workspaceDepDirs, active.langs)` (as `{ trees, extra }`).
  - Computes `seenExtra` as `new Set(extra)`.
  - **For const f of extraObservedFiles:**
    - Calls `path.resolve(f)` (as `abs`).
    - **If** `seenExtra` does not contain `abs`:
      - Calls `seenExtra.add(abs)`.
      - Calls `extra.push(abs)`.
  - Computes `watchedTrees` as `[]`.
  - **For const [dir, recursive] of trees:**
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), isOutputTree(dir, realRoot) ? u…` (as `snapped`).
    - Returns if `snapped` is missing.
    - Calls `watchedTrees.push([dir, recursive, snapped])`.
  - Calls `extra.sort().map((file) => [file, stampOf(file, true, clock)])` (as `extraFiles`).
  - Returns if `clock.maxCtimeMs` is at least `checkStartedAtMs`.
  - Computes `manifest` as `{ version: CHECK_MANIFEST_VERSION, root: realRoot, toolDir: import.meta.dirname, en…`.
  - Calls `writeWhole(path.join(cacheDirectory(root), "check-manifest.json"), JSON.stringify(manif…`.
  **On failure:** handles it with ``.

*Source: [gen-fast.ts:902–952](../../../../packages/vibestack/src/gen-fast.ts#L902-L952)*

### `tryFastCheck(root, frozen)`

*Takes `root: string`, `frozen: boolean`; returns `{ ok: true; results: Result[]; next: string; } | undefined`.*

- Returns `undefined` if `process.env.VIBESTACK_NO_CHECK_MANIFEST` or `process.env.SPEC_TESTS`.
- Returns `undefined` if `pendingNotes(root)`.
- Computes `cacheDir` as `undefined`.
- Tries to updates `cacheDir = cacheDirectory(root)`; if that fails, returns `undefined`.
- Calls `path.join(cacheDir, "check-manifest.json")` (as `manifestPath`).
- Returns `undefined` if `!fs.existsSync(manifestPath)`.
- Calls `path.join(cacheDir, "lock")` (as `lockFile`).
- Calls `tryLock(lockFile)` (as `release`).
- Returns `undefined` if `release` is a number.
- **Tries the following:**
  - Calls `fs.realpathSync(root)` (as `realRoot`).
  - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))` (as `saved`).
  - Returns `undefined` if `saved.version` is not `CHECK_MANIFEST_VERSION` or `saved.root` is not `realRoot` or `saved.toolDir` is not `import.meta.dirname` or `saved.envKey` is not `checkEnvKe…`.
  - Computes `clock` as `{ maxCtimeMs: 0 }`.
  - Calls `loadConfig(realRoot)` (as `config`).
  - Calls `activeTargetOwners(realRoot, config)` (as `active`).
  - Calls `toolDirStamps(true, active.langs, clock)` (as `tools`).
  - Returns `undefined` if `!sameEntries(saved.toolStamps, tools)`.
  - Calls `collectToolchainStamps(realRoot, saved.includeExplore, active, clock)` (as `toolchain`).
  - Returns `undefined` if `toolchain` is missing or false or `!sameEntries(saved.toolchainStamps, toolchain)`.
  - **For const [file, expected] of saved.extraFiles:**
    - Returns `undefined` if `stampOf(file, true, clock)` is not `expected`.
  - **For const [dir, recursive, expected] of saved.watchedTrees:**
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), clock)` (as `actual`).
    - Returns `undefined` if `actual` is missing.
    - **If** `expected` is null or `actual` is null:
      - Returns `undefined` if `expected` is not `actual`.
    - **Otherwise:**
      - Returns `undefined` if `!sameEntries(expected, actual)`.
  - Returns `undefined` if `clock.maxCtimeMs` is at least `performance.timeOrigin`.
  - Calls `path.join(realRoot, "gen", "traces")` (as `tracesDir`).
  - If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
  - Returns `{ ok: true, results: saved.results, next: saved.next }`.
  **On failure:**
    - Returns `undefined`.
  **Always afterwards:** calls `release()`.

*Source: [gen-fast.ts:954–1009](../../../../packages/vibestack/src/gen-fast.ts#L954-L1009)*

### `showFast(r)`

*Takes `r: Pick<Result, "ok" | "summary" | "detail"> & { s…`; returns `string`.*

Returns ``${r.stage === "skipped" ? "-" : r.ok ? "✓" : "✗"} ${r.stage.padEnd(9)} ${r.summary}${r.d…`.

*Source: [gen-fast.ts:1011–1013](../../../../packages/vibestack/src/gen-fast.ts#L1011-L1013)*
