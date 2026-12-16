# gen-fast.ts

*Source: [packages/vibestack/src/gen-fast.ts](../../../../packages/vibestack/src/gen-fast.ts) · TypeScript · rev `18b17795b8dc`*

## Types & Contracts

- **`GenManifestOutput`** *(interface)* — `dir: string`, `entries: [string, string][] | null` · [gen-fast.ts:78–81](../../../../packages/vibestack/src/gen-fast.ts#L78-L81)
- **`GenManifest`** *(interface)* — `version: typeof GEN_MANIFEST_VERSION`, `key: string`, `outputs: GenManifestOutput[]` · [gen-fast.ts:83–87](../../../../packages/vibestack/src/gen-fast.ts#L83-L87)
- **`Result`** *(interface)* — `ok: boolean`, `stage: "model" | "always" | "sometimes" | "replay" | "types" | "proof" | "test…`, `summary: string`, `detail: string`, `where?: string`, `rules?: { file: string; key: string }[]` · [gen-fast.ts:89–97](../../../../packages/vibestack/src/gen-fast.ts#L89-L97)
- **`CheckManifest`** *(interface)* — `version: typeof CHECK_MANIFEST_VERSION`, `root: string`, `toolDir: string`, `envKey: string`, `includeExplore: boolean`, `toolStamps: [string, string][]`, `toolchainStamps: [string, string][]`, `watchedTrees: [string, boolean, [string, string][] | null][]`, `extraFiles: [string, string][]`, `results: Result[]`, `next: string` · [gen-fast.ts:99–111](../../../../packages/vibestack/src/gen-fast.ts#L99-L111)

## Behavior

### `ext`

Calls `path.extname(import.meta.filename)`.

*Source: [gen-fast.ts:40](../../../../packages/vibestack/src/gen-fast.ts#L40)*

### `digest(text)`

*Takes `text` (`string`).*

Delegates to `createHash("sha256").update(text).digest("hex")`.

*Source: [gen-fast.ts:72](../../../../packages/vibestack/src/gen-fast.ts#L72)*

### `sha(parts)`

*Takes `parts` (`string[]`).*

Delegates to `digest(JSON.stringify(parts))`.

*Source: [gen-fast.ts:73](../../../../packages/vibestack/src/gen-fast.ts#L73)*

### `GEN_MANIFEST_VERSION`

*Returns `3`.*

Sets the gen manifest version (`GEN_MANIFEST_VERSION`) to 3.

*Source: [gen-fast.ts:75](../../../../packages/vibestack/src/gen-fast.ts#L75)*

### `CHECK_MANIFEST_VERSION`

*Returns `3`.*

Sets the check manifest version (`CHECK_MANIFEST_VERSION`) to 3.

*Source: [gen-fast.ts:76](../../../../packages/vibestack/src/gen-fast.ts#L76)*

### `rootFilesForLangs(langs)`

*Takes `langs` (`ReadonlySet<TargetLang>`); returns `string[]`.*

- Sets the files to whether `new Set<string>()`.
- Walks through each language in the langs:
  - Walks through each name in the entry for the language in ROOT_FILES_BY_LANG:
    - Adds the name to the files.
- Returns `[...files]`.

*Source: [gen-fast.ts:113–119](../../../../packages/vibestack/src/gen-fast.ts#L113-L119)*

### `statInfo(file, follow?)`

*Takes `file` (`string`) and optional `follow` (`boolean`); returns `{ stamp: string; ctimeMs: number; isFile: boolean; isDir: boolean; isLink: boolean; } | undefined`.*

Sets the s to `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` when the follow exists, otherwise `fs.lstatSync(…`, then returns nothing (`undefined`) when the s is missing, otherwise returns `{ stamp: formatStamp(s), ctimeMs: Number(s.ctimeNs) / 1e6, isFile: s.isFile(), isDir: s.i…`.

*Source: [gen-fast.ts:121–133](../../../../packages/vibestack/src/gen-fast.ts#L121-L133)*

### `stampOf(file, follow?, clock?)`

*Takes `file` (`string`), optional `follow` (`boolean`), and optional `clock` (`{ maxCtimeMs: number }`); returns `string`.*

- Calls `statInfo(file, follow)`.
- Returns "" if the info is missing.
- If the clock exists and the info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = info.ctimeMs`.
- When `info.isLink`:
  - Tries to returns ``l:${info.stamp}:${fs.readlinkSync(file)}``; if that fails, returns ``l:${info.stamp}``.
- Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

*Source: [gen-fast.ts:135–143](../../../../packages/vibestack/src/gen-fast.ts#L135-L143)*

### `stampEntrySafe(file, clock?)`

*Takes `file` (`string`) and optional `clock` (`{ maxCtimeMs: number }`); returns `string | undefined`.*

- Calls `statInfo(file, false)`.
- Returns "" if the info is missing.
- If the clock exists and the info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = info.ctimeMs`.
- When `info.isLink`:
  - Calls `statInfo(file, true)`.
  - Returns nothing (`undefined`) if `!target?.isFile`.
  - If the clock exists and the target's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = target.ctimeMs`.
  - Tries to returns whether ``l:${info.stamp}:${fs.readlinkSync(file)}-` exceeds `${fs.realpathSync(file)}:${target.stamp}``; if that fails, returns nothing (`undefined`).
- Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

*Source: [gen-fast.ts:145–160](../../../../packages/vibestack/src/gen-fast.ts#L145-L160)*

### `snapshotGenDir(dir, skipRootExtras, clock?)`

*Takes `dir` (`string`), `skipRootExtras` (`boolean`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][] | null`.*

- Calls `statInfo(dir, false)`.
- Returns nothing (`null`) if `!info?.isDir`.
- If the clock exists and the info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = info.ctimeMs`.
- Calls `fs.readdirSync(dir).filter((name) => !skipRootExtras || (name !== "traces" && name !== …`.
- Delegates to `names.map((name): [string, string] => [name, stampOf(path.join(dir, name), false, clock…`.

*Source: [gen-fast.ts:162–168](../../../../packages/vibestack/src/gen-fast.ts#L162-L168)*

### `sameManifestOutputs(a, b)`

*Takes `a` (`GenManifestOutput[]`) and `b` (`GenManifestOutput[]`); returns `boolean`.*

- Returns false if the a's length is not the b's length.
- For let i = 0; i < a.length; i++:
  - Returns false if `a[i].dir` is not `b[i].dir`.
  - Sets the ae to `a[i].entries`.
  - Sets the be to `b[i].entries`.
  - When the ae is not set or the be is not set:
    - Returns false if the ae is not the be.
    - Skips to the next iteration.
  - Returns false if `!sameEntries(ae, be)`.
- Returns true.

*Source: [gen-fast.ts:170–180](../../../../packages/vibestack/src/gen-fast.ts#L170-L180)*

### `manifestFilesFor(ownerCfg?, activeLangs?)`

*Takes optional `ownerCfg` (`ResolvedOwnerConfig`) and optional `activeLangs` (`ReadonlySet<TargetLang>`); returns `readonly string[]`.*

- Sets the langs to `ownerCfg?.targets ?? activeLangs`.
- Returns the owner manifest files (`OWNER_MANIFEST_FILES`) if the langs is missing.
- Sets the files to whether `new Set<string>()`.
- Walks through each language in the langs:
  - Sets the manifests to the entry for the language in POLYGLOT_TARGET_MANIFESTS.
  - When the manifests exists:
    - Walks through each name in the manifests:
      - Adds the name to the files.
  - Otherwise:
    - If the language is "vibelang" or the language is "ts", adds "package.json" to the files.
- Returns whether the files' size exceeds `0 ? [...files].sort() : OWNER_MANIFEST_FILES`.

*Source: [gen-fast.ts:182–195](../../../../packages/vibestack/src/gen-fast.ts#L182-L195)*

### `ownerConfigByDir(specConfig)`

*Takes `specConfig` (`ResolvedVibestackConfig["spec"]`); returns `Map<string, ResolvedOwnerConfig>`.*

- Sets the by directory to whether `new Map<string, ResolvedOwnerConfig>()`.
- Walks through each owner config in `Object.values(specConfig.ownerConfigs)`:
  - Saves its directory in the by directory.
- Returns the by directory.

*Source: [gen-fast.ts:197–203](../../../../packages/vibestack/src/gen-fast.ts#L197-L203)*

### `containerDirsOf(root, specConfig)`

*Takes `root` (`string`) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns `string[]`.*

- Sets the containers to whether `new Set<string>()`.
- Walks through each directory in `Object.values(specConfig.owners)`:
  - Calls `dir.indexOf("/")`.
  - If the slash exceeds 0, calls `containers.add(dir.slice(0, slash))`.
- Walks through each conventional in `["apps", "packages"]`:
  - If `fs.existsSync(path.join(root, conventional))`, adds the conventional to the containers.
- Delegates to `[...containers].sort()`.

*Source: [gen-fast.ts:205–215](../../../../packages/vibestack/src/gen-fast.ts#L205-L215)*

### `hasAnyOwnerManifest(absDir, manifests?)`

*Takes `absDir` (`string`) and optional `manifests` (`readonly string[]`); returns `boolean`.*

Delegates to `manifests.some((file) => fs.existsSync(path.join(absDir, file)))`.

*Source: [gen-fast.ts:217–219](../../../../packages/vibestack/src/gen-fast.ts#L217-L219)*

### `isUnownedConventionalDir(root, dir, specDir)`

*Takes `root` (`string`), `dir` (`string`), and `specDir` (`string`); returns `boolean`.*

Calls `path.join(root, dir)`, then returns whether `Boolean(fs.statSync(full, { throwIfNoEntry: false })?.isDirectory())` and `hasAnyOwnerManife…`.

*Source: [gen-fast.ts:221–226](../../../../packages/vibestack/src/gen-fast.ts#L221-L226)*

### `fastCodeDirs(root, specConfig)`

*Takes `root` (`string`) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns `string[]`.*

- Calls `path.join(root, specConfig.dir)`.
- Sets the claimed to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Sets the owners to whether `new Set<string>()`.
- When `fs.existsSync(specRoot)`:
  - Walks through each name in `fs.readdirSync(specRoot)`:
    - When `!(isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig))`:
      - Calls `Object.hasOwn(specConfig.owners, name)`.
      - When the is declared exists:
        - Sets the declared to `specConfig.owners[name]`.
        - When the declared exists:
          - Calls `path.join(root, declared)`.
          - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, adds ``${declared}/`` to the owners.
          - Skips to the next iteration.
      - Calls `[`apps/${name}`, `packages/${name}`].filter((dir) => !claimed.has(dir))`.
      - Finds the entry in the candidates where `isUnownedConventionalDir(root, dir, specConfig.dir)`.
      - If the found exists, adds ``${found}/`` to the owners.
- Walks through each config in `Object.values(specConfig.ownerConfigs)`:
  - When `cfg.dir`:
    - Calls `path.join(root, cfg.dir)`.
    - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, adds ``${cfg.dir}/`` to the owners.
- Returns `["", ...[...owners].sort()]`.

*Source: [gen-fast.ts:228–258](../../../../packages/vibestack/src/gen-fast.ts#L228-L258)*

### `toolDirStamps(includeLib, activeLangs, clock?)`

*Takes `includeLib` (`boolean`), `activeLangs` (`ReadonlySet<TargetLang>`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][]`.*

- Sets the entries to an empty list.
- Walks through each directory in the tool dirs (`TOOL_DIRS`):
  - Calls `path.join(import.meta.dirname, dir)`.
  - Calls `stampOf(full, true, clock)`.
  - When the directory stamp exists:
    - Appends `[`dir:${dir}`, dirStamp]` to the entries.
    - Walks through each name in `fs.readdirSync(full).sort()`:
      - When the name ends with ext:
        - Sets the direction to ``${dir}/${name}`` when the directory exists, otherwise the name.
        - When `!(rel === `selftest${ext}` || rel === `remote-cache${ext}`)`:
          - Sets the required langs to the entry for the direction in POLYGLOT_TOOL_FILES.
          - If `!(requiredLangs && !requiredLangs.some((lang) => activeLangs.has(lang)))`, appends `[rel, stampOf(path.join(full, name), true, clock)]` to the entries.
- Calls `path.join(import.meta.dirname, "std")`.
- When `fs.existsSync(stdDir)`:
  - Appends `["dir:std", stampOf(stdDir, true, clock)]` to the entries.
  - Walks through each name in `fs.readdirSync(stdDir, { recursive: true, encoding: "utf8" …`:
    - Appends `[`std/${name}`, stampOf(path.join(stdDir, name), true, cloc…` to the entries.
- When the include lib exists:
  - Calls `path.join(import.meta.dirname, "proof", "lib.dfy")`.
  - Appends `["proof/lib.dfy", stampOf(lib, true, clock)]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:260–288](../../../../packages/vibestack/src/gen-fast.ts#L260-L288)*

### `findPackageDir(realExe, pkgName, scopeDir?)`

*Takes `realExe` (`string`), `pkgName` (`string`), and optional `scopeDir` (`string`); returns `{ dir: string; pkg?: Record<string, unknown>; } | undefined`.*

- Calls `path.dirname(realExe)`.
- Sets the direct to `scopeDir ? path.resolve(binDir, "..", scopeDir, pkgName.split("/")[1], "package.jso…`.
- When `fs.existsSync(direct)`:
  - Tries the following:
    - Calls `fs.realpathSync(path.dirname(direct))`.
    - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
    - Returns `dir` and `pkg`.
    On failure: handles it with ``.
- For let dir = binDir; dir !== path.dirname(dir); dir = path.dirname(dir):
  - Calls `path.join(dir, "package.json")`.
  - When `fs.existsSync(candidate)`:
    - Tries the following:
      - Calls `JSON.parse(fs.readFileSync(candidate, "utf8"))`.
      - Returns `dir` and `pkg` if the package's name is the package name.
      On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [gen-fast.ts:290–311](../../../../packages/vibestack/src/gen-fast.ts#L290-L311)*

### `quintFastStamps(root, clock?)`

*Takes `root` (`string`) and optional `clock` (`{ maxCtimeMs: number }`); returns `string[] | undefined`.*

- Calls `findBin("quint", root)`.
- Returns nothing (`undefined`) if the exe is missing.
- Calls `stampOf(exe, false, clock)`.
- Returns nothing (`undefined`) if the exe stamp is missing.
- Sets the real exe to nothing (`undefined`).
- Tries to updates the real exe to `fs.realpathSync(exe)`; if that fails, returns nothing (`undefined`).
- Calls `stampOf(realExe, true, clock)`.
- Returns nothing (`undefined`) if the real stamp is missing.
- Sets the stamps to `[ exe, exeStamp, realExe, realStamp, process.execPath, process.version, process.pla…`.
- Calls `findPackageDir(realExe, "@informalsystems/quint", "@informalsystems")`.
- When the found exists:
  - Calls `path.join(found.dir, "package.json")`.
  - Appends the manifest path to the stamps.
  - Sets the bin field to `found.pkg?.bin`.
  - Sets the bin entry to the bin field when the bin field is a string, otherwise `binField?.quint`.
  - When the bin entry is a string:
    - Calls `path.resolve(found.dir, binEntry)`.
    - Appends the entry to the stamps.
  - Calls `path.join(found.dir, "dist", "src", "cliCommands.js")`.
  - Appends the CLI commands to the stamps.
  - Calls `path.join(found.dir, "dist", "src", "rust", "binaryManager.js")`.
  - Appends the binary manager to the stamps.
- For let dir = path.dirname(exe); dir !== path.dirname(dir); dir = path.dirname(dir):
  - Sets the mod yaml to `path.join(dir, ".modules.yaml")` when `path.basename(dir)` is "node_modules", otherwise `path.join…`.
  - When `fs.existsSync(modYaml)`:
    - Appends the mod yaml to the stamps.
    - Exits the loop.
- For let dir = path.resolve(root); dir !== path.dirname(dir); dir = path.dirname(dir):
  - Calls `path.join(dir, "pnpm-lock.yaml")`.
  - When `fs.existsSync(lock)`:
    - Appends the lock to the stamps.
    - Exits the loop.
- Returns the stamps.

*Source: [gen-fast.ts:313–352](../../../../packages/vibestack/src/gen-fast.ts#L313-L352)*

### `lscFastStamps(root, clock?)`

*Takes `root` (`string`) and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][] | undefined`.*

- Calls `findBin("lsc", root)`.
- Returns `[["lsc", ""]]` if the exe is missing.
- Sets the entries to `[["lsc:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- Tries the following:
  - Calls `fs.realpathSync(exe)`.
  - Appends `["lsc:real", `${realExe}|${stampOf(realExe, true, clock)}`]` to the entries.
  - Calls `findPackageDir(realExe, "lemmascript")`.
  - Returns nothing (`undefined`) if the found is missing.
  - Calls `path.join(found.dir, "package.json")`.
  - Appends `["lsc:pkg", stampOf(pkgPath, true, clock)]` to the entries.
  - Calls `path.join(found.dir, "tools", "dist")`.
  - Appends `["lsc:dist-dir", stampOf(distDir, true, clock)]` to the entries.
  - Walks through each name in `fs.readdirSync(distDir).filter((f) => f.endsWith(".js")).so…`:
    - Appends `[`lsc:dist/${name}`, stampOf(path.join(distDir, name), true…` to the entries.
  On failure:
    - Returns nothing (`undefined`).
- Returns the entries.

*Source: [gen-fast.ts:354–374](../../../../packages/vibestack/src/gen-fast.ts#L354-L374)*

### `findPlaywrightCoreDir(root)`

*Takes `root` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `createRequire(import.meta.url)`.
  - Calls `req.resolve("playwright/package.json")`.
  - Delegates to `path.dirname(createRequire(pwPkg).resolve("playwright-core"))`.
  On failure: handles it with ``.
- For let dir = path.resolve(root); ; dir = path.dirname(dir):
  - Calls `path.join(dir, "node_modules", "playwright-core")`.
  - Returns the candidate if `fs.existsSync(path.join(candidate, "browsers.json"))`.
  - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.

*Source: [gen-fast.ts:376–387](../../../../packages/vibestack/src/gen-fast.ts#L376-L387)*

### `chromiumFastStamps(root, clock?)`

*Takes `root` (`string`) and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][]`.*

- Sets the entries to an empty list.
- Sets the chrome to the process's environment chrome.
- If the chrome exists, appends `["chrome:env", `${chrome}|${stampOf(chrome, true, clock)}`]` to the entries.
- Calls `findPlaywrightCoreDir(root)`.
- When the pw core directory exists:
  - Calls `path.join(pwCoreDir, "browsers.json")`.
  - Appends `["pw:browsers.json", `${browsers}|${stampOf(browsers, true,…` to the entries.
- Sets the environment browsers to the process's environment playwright browsers path.
- Sets the cache base to `(pwCoreDir ? path.join(pwCoreDir, ".local-browsers") : "")` when the environment browsers is "0", otherwise `…`.
- Appends `["pw:cache", `${cacheBase}|${cacheBase ? stampOf(cacheBase,…` to the entries.
- When the cache base exists and `fs.existsSync(cacheBase)`:
  - Tries the following:
    - Walks through each name in `fs.readdirSync(cacheBase).filter((n) => n.startsWith("chrom…`:
      - Appends `[`pw:${name}`, stampOf(path.join(cacheBase, name), true, cl…` to the entries.
    On failure: handles it with ``.
- Returns the entries.

*Source: [gen-fast.ts:389–415](../../../../packages/vibestack/src/gen-fast.ts#L389-L415)*

### `wrapperDotnet(file)`

*Takes `file` (`string`); returns `string | undefined`.*

- Tries the following:
  - Calls `fs.statSync(file)`.
  - Returns nothing (`undefined`) if `!st.isFile()` or the st's size exceeds 8192.
  - Calls `fs.readFileSync(file, "utf8")`.
  - Calls `text.match(/(?:^|[\s"'=])((?:\/|[A-Za-z]:[\\/])[^\s"'`]*?dotnet(?:\.exe)?)(?=[\s"'`]|$)…`.
  - Returns `match?.[1]`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [gen-fast.ts:417–427](../../../../packages/vibestack/src/gen-fast.ts#L417-L427)*

### `dafnyFastStamps(_root, clock?)`

*Takes `_root` (`string`) and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][]`.*

- Calls `findDafny()`.
- Returns `[["dafny", ""]]` if the exe is missing.
- Sets the entries to `[["dafny:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- Tries the following:
  - Calls `fs.realpathSync(exe)`.
  - Appends `["dafny:real", `${realExe}|${stampOf(realExe, true, clock)}…` to the entries.
  - Calls `path.dirname(realExe)`.
  - Calls `path.join(dir, "Dafny.dll")`.
  - Calls `fs.existsSync(dll)`.
  - If the has dll exists, appends `["dafny:dll", stampOf(dll, true, clock)]` to the entries.
  - Calls `path.resolve(dir, "..", "libexec", "Dafny.dll")`.
  - Calls `fs.existsSync(libexecDll)`.
  - If the has libexec exists, appends `["dafny:libexec", stampOf(libexecDll, true, clock)]` to the entries.
  - Sets the dotnet to whether `wrapperDotnet(exe) ?? wrapperDotnet(realExe) ?? ((hasDll || hasLibexec) ? onPath("d…`.
  - If the dotnet exists, appends `["dafny:dotnet", `${dotnet}|${stampOf(dotnet, true, clock)}…` to the entries.
  - Sets the preferred z3 to 0 when `(name: string) => name.includes("4.12.1")`, otherwise `name.includes("4.8.5") ? 1 : 2`.
  - Calls `[dir, path.resolve(dir, "..", "libexec")] .map((d) => path.join(d, "z3", "bin")) .filte…`.
  - Calls `path.join(path.dirname(exe), process.platform === "win32" ? "z3.exe" : "z3")`.
  - Calls `(() => { if (!fs.statSync(besideZ3, { throwIfNoEntry: false })?.isFile()) return false;…`.
  - Finds the entry in `[...bundledZ3, ...(besideOk ? [besideZ3] : []), ...(onPath("z3") ? [onPath("z3")!] : [])]` where `fs.existsSync(p)`.
  - If the z3 exists, appends `["dafny:z3", `${z3}|${stampOf(z3, true, clock)}`]` to the entries.
  On failure:
    - Appends `["dafny:real", ""]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:429–464](../../../../packages/vibestack/src/gen-fast.ts#L429-L464)*

### `evaluatorFastStamps(clock?)`

*Takes optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][]`.*

- Sets the home to `process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint")`.
- Returns `[["quint-home", home]]` if `!path.isAbsolute(home)`.
- Calls `stampOf(home, false, clock)`.
- Returns `[["quint-home", ""]]` if the home stamp is missing.
- Sets the entries to `[["quint-home", `${home}|${homeStamp}`]]`.
- Tries the following:
  - Sets the binary to "quint_evaluator.exe" when the process' platform is "win32", otherwise "quint_evaluator".
  - Walks through each name in `fs.readdirSync(home).filter((n) => n.startsWith("rust-evalu…`:
    - Appends `[`quint-eval:${name}`, stampOf(path.join(home, name, binary…` to the entries.
  On failure: handles it with ``.
- Returns the entries.

*Source: [gen-fast.ts:466–479](../../../../packages/vibestack/src/gen-fast.ts#L466-L479)*

### `binFastStamp(name, root, clock?)`

*Takes `name` (`string`), `root` (`string`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string]`.*

- Calls `findBin(name, root)`.
- Returns `[`bin:${name}`, ""]` if the exe is missing.
- Sets the real to "".
- Tries to updates the real to `fs.realpathSync(exe)`; if that fails, handles it with ``.
- Returns `[`bin:${name}`, `${exe}|${stampOf(exe, false, clock)}|${real}|${real ? stampOf(real, true…`.

*Source: [gen-fast.ts:481–487](../../../../packages/vibestack/src/gen-fast.ts#L481-L487)*

### `specFileStamps(root, specConfig, clock?)`

*Takes `root` (`string`), `specConfig` (`ResolvedVibestackConfig["spec"]`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][] | undefined`.*

- Calls `path.join(root, specConfig.dir)`.
- Calls `statInfo(dir, false)`.
- Returns nothing (`undefined`) if the root info is missing or `rootInfo.isLink` or the root info's is directory is missing.
- If the clock exists and the root info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Sets the entries to an empty list.
- Sets the stack to `[dir]`.
- While `stack.length`:
  - Calls `stack.pop()`.
  - Walks through each item in `fs.readdirSync(folder, { withFileTypes: true })`:
    - Calls `path.join(folder, item.name)`.
    - Calls `path.relative(root, full).replaceAll(path.sep, "/")`.
    - When `!(isExcludedSpecPath(rel, specConfig))`:
      - Returns nothing (`undefined`) if `item.isSymbolicLink()`.
      - When `item.isDirectory()`:
        - Appends the full to the stack.
      - Otherwise:
        - If `item.isFile()` and its name ends with ".md", appends `[rel, stampOf(full, false, clock)]` to the entries.
- Returns nothing (`undefined`) if the entries' length is missing.
- Calls `entries.sort((a, b) => a[0].localeCompare(b[0]))`.
- Returns the entries.

*Source: [gen-fast.ts:489–510](../../../../packages/vibestack/src/gen-fast.ts#L489-L510)*

### `containerStamps(root, specConfig, activeLangs, clock?)`

*Takes `root` (`string`), `specConfig` (`ResolvedVibestackConfig["spec"]`), `activeLangs` (`ReadonlySet<TargetLang>`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][]`.*

- Sets the out to an empty list.
- Calls `ownerConfigByDir(specConfig)`.
- Sets the candidates to whether `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each container in `containerDirsOf(root, specConfig)`:
  - Calls `path.join(root, container)`.
  - When `!fs.existsSync(dir)`:
    - Appends `[container, ""]` to the out.
    - Skips to the next iteration.
  - Appends `[container, stampOf(dir, false, clock)]` to the out.
  - Tries the following:
    - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>…`:
      - If `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name, adds ``${container}/${item.name}`` to the candidates.
    On failure: handles it with ``.
- Walks through each direction in `[...candidates].sort()`:
  - Calls `manifestFilesFor(byDir.get(rel), activeLangs)`.
  - Walks through each file in the manifests:
    - Appends `[`${rel}/${file}`, stampOf(path.join(root, rel, file), true…` to the out.
  - Appends `[`${rel}/${specConfig.dir}`, stampOf(path.join(root, rel, s…` to the out.
- Returns the out.

*Source: [gen-fast.ts:512–540](../../../../packages/vibestack/src/gen-fast.ts#L512-L540)*

### `genManifestInputs(root)`

*Takes `root` (`string`); returns `{ key: string; dirs: string[]; maxCtimeMs: number; } | undefined`.*

- Sets the clock to `{ maxCtimeMs: 0 }`.
- Calls `quintFastStamps(root, clock)`.
- Returns nothing (`undefined`) if the quint stamps is missing.
- Calls `loadConfig(root)`.
- Calls `specFileStamps(root, config.spec, clock)`.
- Returns nothing (`undefined`) if the spec stamps is missing.
- Calls `fastCodeDirs(root, config.spec)`.
- Calls `activeTargetOwners(root, config, dirs)`.
- Calls `ownerConfigByDir(config.spec)`.
- Sets the owner stamps to an empty list.
- Walks through each directory in the dirs:
  - Strips trailing slashes from the directory.
  - Sets the owner config to `byDir.get(cleanDir)` when the clean directory exists, otherwise the config's root owner.
  - Walks through each file in `manifestFilesFor(ownerCfg, langs)`:
    - Appends `[`${dir}${file}`, stampOf(path.join(root, dir, file), true,…` to the owner stamps.
  - When the langs already contains "rust":
    - Walks through each member in `[...cargoWorkspaceMemberDirs(path.join(root, dir))].sort()`:
      - Calls `path.join(root, dir, member, "Cargo.toml")`.
      - Appends `[path.relative(root, file), stampOf(file, true, clock)]` to the owner stamps.
- Calls `toolDirStamps(false, langs, clock)`.
- Calls `containerStamps(root, config.spec, langs, clock)`.
- Calls `rootFilesForLangs(langs)`.
- Sets the config stamps to `[ ["vibestack.json", stampOf(path.join(root, "vibestack.json"), true, clock)], ...r…`.
- Calls `sha( "gen-manifest-v3", import.meta.dirname, JSON.stringify(tools), JSON.stringify(quin…`.
- Returns `{ key, dirs, maxCtimeMs: clock.maxCtimeMs }`.

*Source: [gen-fast.ts:542–587](../../../../packages/vibestack/src/gen-fast.ts#L542-L587)*

### `writeGenManifest(root, beforeKey, startedAtMs)`

*Takes `root` (`string`), `beforeKey` (`string`), and `startedAtMs` (`number`).*

- Tries the following:
  - Calls `genManifestInputs(root)`.
  - Returns if the after is missing or the after's key is not the before key or the after's maximum ctime milliseconds is at least the started at milliseconds.
  - Sets the clock to `{ maxCtimeMs: 0 }`.
  - Calls `after.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), di…`.
  - Calls `path.join(cacheDirectory(root), "gen-manifest.json")`.
  - Sets the manifest to `{ version: GEN_MANIFEST_VERSION, key: after.key, outputs }`.
  - Calls `writeWhole(manifestPath, JSON.stringify(manifest))`.
  On failure: handles it with ``.

*Source: [gen-fast.ts:589–599](../../../../packages/vibestack/src/gen-fast.ts#L589-L599)*

### `tryFastGen(root)`

*Takes `root` (`string`); returns `boolean`.*

- Sets the cache directory to nothing (`undefined`).
- Tries to updates the cache directory to `cacheDirectory(root)`; if that fails, returns false.
- Calls `path.join(cacheDir, "gen-manifest.json")`.
- Returns false if `!fs.existsSync(manifestPath)`.
- Calls `path.join(cacheDir, "lock")`.
- Calls `tryLock(lockFile)`.
- Returns false if the release is a number.
- Tries the following:
  - Calls `genManifestInputs(root)`.
  - Returns false if the before is missing or the before's maximum ctime milliseconds is at least the performance's time origin.
  - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
  - Returns false if the saved's version is not the gen manifest version (`GEN_MANIFEST_VERSION`) or the saved's key is not the before's key or `!Array.isArray(saved.outputs)`.
  - Sets the out clock to `{ maxCtimeMs: 0 }`.
  - Calls `before.dirs.map((dir) => ({ dir, entries: snapshotGenDir(path.join(root, dir, "gen"), d…`.
  - Returns false if the out clock's maximum ctime milliseconds is at least the performance's time origin.
  - Delegates to `sameManifestOutputs(saved.outputs, actual)`.
  On failure:
    - Returns false.
  Always afterwards: calls `release()`.

*Source: [gen-fast.ts:601–623](../../../../packages/vibestack/src/gen-fast.ts#L601-L623)*

### `snapshotTree(dir, recursive, skipNames, clock?)`

*Takes `dir` (`string`), `recursive` (`boolean`), `skipNames` (`ReadonlySet<string>`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][] | null | undefined`.*

- Calls `statInfo(dir, false)`.
- Returns nothing (`null`) if the root info is missing.
- Returns nothing (`undefined`) if `rootInfo.isLink` or the root info's is directory is missing.
- If the clock exists and the root info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Sets the entries to an empty list.
- Sets the walk to `(folder: string, prefix: string): boolean => { for (const item of fs.readdirSync(fo…`.
- Returns `walk(dir, "") ? entries : undefined`.

*Source: [gen-fast.ts:625–650](../../../../packages/vibestack/src/gen-fast.ts#L625-L650)*

### `skipSetFor(dir, root)`

*Takes `dir` (`string`) and `root` (`string`); returns `ReadonlySet<string>`.*

Returns the skip root gen (`SKIP_ROOT_GEN`) if the directory is `path.join(root, "gen")`, then returns the skip proof shared (`SKIP_PROOF_SHARED`) when the directory is `path.join(root, "gen", "proof")`, otherwise returns the skip none (`SKIP_NONE`).

*Source: [gen-fast.ts:656–660](../../../../packages/vibestack/src/gen-fast.ts#L656-L660)*

### `checkEnvKey(frozen)`

*Takes `frozen` (`boolean`); returns `string`.*

Delegates to `sha( frozen ? "frozen" : "normal", process.execPath, process.version, process.platform,…`.

*Source: [gen-fast.ts:662–671](../../../../packages/vibestack/src/gen-fast.ts#L662-L671)*

### `hasRootOwnedSpec(root, specConfig)`

*Takes `root` (`string`) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns `boolean`.*

- Calls `path.join(root, specConfig.dir)`.
- Returns false if `!fs.existsSync(specRoot)`.
- Sets the claimed to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each item in `fs.readdirSync(specRoot, { withFileTypes: true })`:
  - When `!(isExcludedSpecPath(`${specConfig.dir}/${item.name}`, specConfig))`:
    - Returns true if `item.isFile()` and its name ends with ".md".
    - When `item.isDirectory()`:
      - When `Object.hasOwn(specConfig.owners, item.name)`:
        - Returns true if `!specConfig.owners[item.name]`.
        - Skips to the next iteration.
      - Calls `[`apps/${item.name}`, `packages/${item.name}`].some( (dir) => !claimed.has(dir) && isUn…`.
      - Returns true if the has conventional is missing.
- Returns false.

*Source: [gen-fast.ts:673–692](../../../../packages/vibestack/src/gen-fast.ts#L673-L692)*

### `hasSrcIndexHtml(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Calls `path.join(dir, "src")`.
- Returns false if `!fs.existsSync(srcDir)`.
- Sets the stack to `[srcDir]`.
- While `stack.length`:
  - Calls `stack.pop()`.
  - Sets the items to nothing (`undefined`).
  - Tries to updates the items to `fs.readdirSync(current, { withFileTypes: true })`; if that fails, skips to the next iteration.
  - Walks through each item in the items:
    - Returns true if `item.isFile()` and its name is "index.html".
    - If `item.isDirectory()` and the skip dirs (`SKIP_DIRS`) does not contain its name, appends `path.join(current, item.name)` to the stack.
- Returns false.

*Source: [gen-fast.ts:694–708](../../../../packages/vibestack/src/gen-fast.ts#L694-L708)*

### `ownerHasExploreSetup(ownerDir, owner)`

*Takes `ownerDir` (`string`) and `owner` (`ResolvedOwnerConfig`); returns `boolean`.*

- Returns false if the owner's stages explore is "skip".
- Returns true if `owner.explore?.command` or `owner.explore?.url` or `owner.explore?.page`.
- Returns true if `fs.existsSync(path.join(ownerDir, "index.html"))`.
- Returns true if `fs.existsSync(path.join(ownerDir, "test", "bombadil.ts"))` or `fs.existsSync(path.join(ownerDir, "tests", "bombadil.ts"))`.
- Returns true if `hasSrcIndexHtml(ownerDir)`.
- If the owner's language is neither "vibelang" nor "ts", delegates to `NON_TS_PAGE_CANDIDATES.some((rel) => fs.existsSync(path.join(ownerDir, rel)))`.
- Returns false.

*Source: [gen-fast.ts:710–720](../../../../packages/vibestack/src/gen-fast.ts#L710-L720)*

### `activeTargetOwners(root, config, knownDirs?)`

*Takes `root` (`string`), `config` (`ResolvedVibestackConfig`), and optional `knownDirs` (`readonly string[]`); returns `{ langs: Set<TargetLang>; owners: { lang: TargetLang; relDir: string; absDir: string; }[]; hasExplore: boolean; }`.*

- Sets the langs to whether `new Set<TargetLang>()`.
- Sets the owners to an empty list.
- Sets the seen to whether `new Set<string>()`.
- Sets the has explore to false.
- Sets the record to `(lang: TargetLang, relDir: string) => { langs.add(lang); const key = `${lang}\0${re…`.
- Calls `Object.values(config.spec.ownerConfigs)`.
- Calls `ownerConfigByDir(config.spec)`.
- Calls `declared.some((owner) => owner.dir === "")`.
- Calls `hasAnyOwnerManifest(root, manifestFilesFor(config.rootOwner))`.
- Calls `hasRootOwnedSpec(root, config.spec)`.
- Walks through each owner in the declared:
  - Sets the owner directory to `path.join(root, owner.dir)` when `owner.dir`, otherwise the root.
  - If the has explore is missing and `ownerHasExploreSetup(ownerDir, owner)`, updates the has explore to true.
  - Walks through each language in its targets:
    - Calls `record(lang, owner.dir)`.
- Walks through each directory in `knownDirs ?? fastCodeDirs(root, config.spec)`:
  - Strips trailing slashes from the directory.
  - When the clean directory exists or the by directory already contains the clean directory:
    - Calls `ownerConfigFor(root, dir)`.
    - If the has explore is missing and `ownerHasExploreSetup(path.join(root, cleanDir), ownerCfg)`, updates the has explore to true.
    - Walks through each language in the owner config's targets:
      - Calls `record(lang, cleanDir)`.
- When the declared is empty or the has explicit root exists or the has root spec exists or the has root manifest exists:
  - When the declared is empty:
    - Calls `detectOwnerLang(root)`.
    - If the detected exists, calls `record(detected, "")`.
  - If the has explore is missing and `ownerHasExploreSetup(root, config.rootOwner)`, updates the has explore to true.
  - Walks through each language in the config's root owner targets:
    - Calls `record(lang, "")`.
- Returns `langs`, `owners`, and `hasExplore`.

*Source: [gen-fast.ts:722–766](../../../../packages/vibestack/src/gen-fast.ts#L722-L766)*

### `collectToolchainStamps(root, includeExplore, active, clock?)`

*Takes `root` (`string`), `includeExplore` (`boolean`), `active` (`ReturnType<typeof activeTargetOwners>`), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string][] | undefined`.*

- Calls `quintFastStamps(root, clock)`.
- Returns nothing (`undefined`) if the quint is missing.
- Sets `{ langs, owners, hasExplore }` to the active.
- Calls `langs.has("vibelang")`.
- Sets the has ts like to whether the has vibelang exists or the langs already contains "ts".
- Sets the entries to `[ ["quint", sha(...quint)], ["workspace:members", sha(...workspaceMemberDirs(root))…`.
- When the has ts like exists:
  - Calls `lscFastStamps(root, clock)`.
  - Returns nothing (`undefined`) if the lsc is missing.
  - Appends `...lsc` to the entries.
- Appends `...dafnyFastStamps(root, clock)` to the entries.
- If the has vibelang exists, appends `binFastStamp("vibelang", root, clock)` to the entries.
- If the has ts like exists, appends `binFastStamp("tsc", root, clock)` to the entries.
- If the include explore exists and the has explore exists, appends `["page:environment", pageEnvironment()]` to the entries.
- For each `{ lang, relDir, absDir }` in `owners.sort((a, b) => a.lang.localeCompare(b.lang) || a.rel…`:
  - When `POLYGLOT_TARGET_MANIFESTS[lang]` or `!fs.existsSync(absDir)`:
    - Appends whether `[`target:${lang}:${relDir || "."}:environment`, targetEnvir…` to the entries.
    - Calls `collectTargetFastStamps(lang, absDir, root, clock)`.
    - For each `[k, v]` in `stamps`:
      - Appends whether `[`target:${lang}:${relDir || "."}:${k}`, v]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:768–809](../../../../packages/vibestack/src/gen-fast.ts#L768-L809)*

### `collectWatchedTargets(root, dirs, specConfig, workspaceDepDirs, activeLangs)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `specConfig` (`ResolvedVibestackConfig["spec"]`), `workspaceDepDirs` (`readonly string[]`), and `activeLangs` (`ReadonlySet<TargetLang>`); returns `{ trees: [string, boolean][]; extra: string[]; }`.*

- Sets the spec directory to the spec config's directory.
- Calls `ownerConfigByDir(specConfig)`.
- Calls `containerDirsOf(root, specConfig)`.
- Sets the container set to `new Set(containers)`.
- Sets the has cargo language to whether the active langs already contains "rust" or the active langs already contains "solana".
- Sets the has ts like to whether the active langs already contains "vibelang" or the active langs already contains "ts".
- Sets the trees to an empty list.
- Sets the seen trees to whether `new Set<string>()`.
- Sets the add tree to `(dir: string, recursive: boolean) => { const abs = path.resolve(dir); const key = `…`.
- Sets the extra to an empty list.
- Sets the seen extra to whether `new Set<string>()`.
- Sets the add extra to `(file: string) => { const abs = path.resolve(file); if (!seenExtra.has(abs)) { seen…`.
- Calls `addTree(root, false)`.
- Walks through each container in the containers:
  - Calls `addTree(path.join(root, container), false)`.
- Calls `addTree(path.join(root, specDir), true)`.
- Calls `addTree(path.join(root, "prototype"), true)`.
- Calls `addTree(path.join(root, "gen"), true)`.
- Calls `addTree(path.join(root, "gen", "proof"), true)`.
- Sets the root spec top to `specDir.split("/")[0]`.
- Sets the declared owner dirs to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each directory in the dirs:
  - Calls `path.join(root, dir)`.
  - Calls `addTree(base, false)`.
  - Calls `addExtra(path.join(base, "test", "__traces__", "bombadil"))`.
  - If the directory exists, calls `addTree(path.join(base, "gen"), true)`.
  - When `fs.existsSync(base)`:
    - Sets the cargo members to `cargoWorkspaceMemberDirs(base)` when the has cargo language exists, otherwise whether `new Set<string>()`.
    - Walks through each item in `fs.readdirSync(base, { withFileTypes: true }).sort((a, b) =…`:
      - When `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name or its name is "gen":
        - When the directory exists and the container set already contains its name or its name is the root spec top:
          - Sets the direction from root to ``${dir}${item.name}`` when the directory exists, otherwise its name.
          - Sets the is cargo member to whether the cargo members already contains its name and the declared owner dirs does not contain the direction from root and `!fs.existsSyn…`.
          - If the is cargo member exists and `hasAnyOwnerManifest(path.join(base, item.name))`, calls `addTree(path.join(base, item.name), true)`.
- Sets the owner candidates to whether `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each container in the containers:
  - Calls `path.join(root, container)`.
  - When `fs.existsSync(dir)`:
    - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>…`:
      - If `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name, adds ``${container}/${item.name}`` to the owner candidates.
- Walks through each candidate in `[...ownerCandidates].sort()`:
  - Walks through each file in `manifestFilesFor(byDir.get(candidate), activeLangs)`:
    - Calls `addExtra(path.join(root, candidate, file))`.
  - Calls `addExtra(path.join(root, candidate, specDir))`.
- Calls `path.resolve(root)`.
- Walks through each dep in `[...new Set(workspaceDepDirs)].sort()`:
  - Calls `path.resolve(dep)`.
  - If the abs dep is not the abs root, calls `addTree(absDep, true)`.
- Calls `rootFilesForLangs(activeLangs)`.
- For let up = path.resolve(root); ; up = path.dirname(up):
  - Walks through each name in the root files:
    - Calls `addExtra(path.join(up, name))`.
  - If the has ts like exists, calls `addExtra(path.join(up, "node_modules", ".modules.yaml"))`.
  - If `fs.existsSync(path.join(up, ".git"))` or the up is `path.dirname(up)`, exits the loop.
- Returns `trees` and `extra`.

*Source: [gen-fast.ts:811–895](../../../../packages/vibestack/src/gen-fast.ts#L811-L895)*

### `isOutputTree(dir, realRoot)`

*Takes `dir` (`string`) and `realRoot` (`string`); returns `boolean`.*

Calls `path.relative(realRoot, dir).split(path.sep)`, then returns rel[0] === "gen" || rel.at(-1) === "gen.

*Source: [gen-fast.ts:897–900](../../../../packages/vibestack/src/gen-fast.ts#L897-L900)*

### `writeCheckManifest(root, dirs, specConfig, workspaceDepDirs, results, next, checkStartedAtMs, extraObservedFiles?, includeExplore?, frozen?)`

*Takes `root` (`string`), `dirs` (`readonly string[]`), `specConfig` (`ResolvedVibestackConfig["spec"]`), `workspaceDepDirs` (`readonly string[]`), `results` (`Result[]`), `next` (`string`), `checkStartedAtMs` (`number`), optional `extraObservedFiles` (`readonly string[]`), optional `includeExplore` (`boolean`), and optional `frozen` (`boolean`).*

- Returns if `process.env.VIBESTACK_NO_CHECK_MANIFEST`.
- Tries the following:
  - Calls `fs.realpathSync(root)`.
  - Calls `loadConfig(realRoot)`.
  - Calls `activeTargetOwners(realRoot, config, dirs)`.
  - Sets the clock to `{ maxCtimeMs: 0 }`.
  - Calls `toolDirStamps(true, active.langs, clock)`.
  - Calls `collectToolchainStamps(realRoot, includeExplore, active, clock)`.
  - Returns if the toolchain stamps is missing.
  - Calls `collectWatchedTargets(realRoot, dirs, specConfig, workspaceDepDirs, active.langs)`.
  - Sets the seen extra to `new Set(extra)`.
  - Walks through each f in the extra observed files:
    - Calls `path.resolve(f)`.
    - When the seen extra does not contain the abs:
      - Adds the abs to the seen extra.
      - Appends the abs to the extra.
  - Sets the watched trees to an empty list.
  - For each `[dir, recursive]` in `trees`:
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), isOutputTree(dir, realRoot) ? u…`.
    - Returns if the snapped is missing.
    - Appends `[dir, recursive, snapped]` to the watched trees.
  - Calls `extra.sort().map((file) => [file, stampOf(file, true, clock)])`.
  - Returns if the clock's maximum ctime milliseconds is at least the check started at milliseconds.
  - Sets the manifest to `{ version: CHECK_MANIFEST_VERSION, root: realRoot, toolDir: import.meta.dirname, en…`.
  - Calls `writeWhole(path.join(cacheDirectory(root), "check-manifest.json"), JSON.stringify(manif…`.
  On failure: handles it with ``.

*Source: [gen-fast.ts:902–952](../../../../packages/vibestack/src/gen-fast.ts#L902-L952)*

### `tryFastCheck(root, frozen?)`

*Takes `root` (`string`) and optional `frozen` (`boolean`); returns `{ ok: true; results: Result[]; next: string; } | undefined`.*

- Returns nothing (`undefined`) if `process.env.VIBESTACK_NO_CHECK_MANIFEST` or `process.env.SPEC_TESTS`.
- Returns nothing (`undefined`) if `pendingNotes(root)`.
- Sets the cache directory to nothing (`undefined`).
- Tries to updates the cache directory to `cacheDirectory(root)`; if that fails, returns nothing (`undefined`).
- Calls `path.join(cacheDir, "check-manifest.json")`.
- Returns nothing (`undefined`) if `!fs.existsSync(manifestPath)`.
- Calls `path.join(cacheDir, "lock")`.
- Calls `tryLock(lockFile)`.
- Returns nothing (`undefined`) if the release is a number.
- Tries the following:
  - Calls `fs.realpathSync(root)`.
  - Calls `JSON.parse(fs.readFileSync(manifestPath, "utf8"))`.
  - Returns nothing (`undefined`) if the saved's version is not the check manifest version (`CHECK_MANIFEST_VERSION`) or the saved's root is not the real root or the saved's tool directory is not the import's metadata dirname or the saved's environment key is not `checkEnvKe…`.
  - Sets the clock to `{ maxCtimeMs: 0 }`.
  - Calls `loadConfig(realRoot)`.
  - Calls `activeTargetOwners(realRoot, config)`.
  - Calls `toolDirStamps(true, active.langs, clock)`.
  - Returns nothing (`undefined`) if `!sameEntries(saved.toolStamps, tools)`.
  - Calls `collectToolchainStamps(realRoot, saved.includeExplore, active, clock)`.
  - Returns nothing (`undefined`) if the toolchain is missing or `!sameEntries(saved.toolchainStamps, toolchain)`.
  - For each `[file, expected]` in `saved.extraFiles`:
    - Returns nothing (`undefined`) if `stampOf(file, true, clock)` is not the expected.
  - For each `[dir, recursive, expected]` in `saved.watchedTrees`:
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), clock)`.
    - Returns nothing (`undefined`) if the actual is missing.
    - When the expected is not set or the actual is not set:
      - Returns nothing (`undefined`) if the expected is not the actual.
    - Otherwise:
      - Returns nothing (`undefined`) if `!sameEntries(expected, actual)`.
  - Returns nothing (`undefined`) if the clock's maximum ctime milliseconds is at least the performance's time origin.
  - Calls `path.join(realRoot, "gen", "traces")`.
  - If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
  - Returns `{ ok: true, results: saved.results, next: saved.next }`.
  On failure:
    - Returns nothing (`undefined`).
  Always afterwards: calls `release()`.

*Source: [gen-fast.ts:954–1009](../../../../packages/vibestack/src/gen-fast.ts#L954-L1009)*

### `showFast(r)`

*Takes `r` (`Pick<Result, "ok" | "summary" | "detail"> & { stage: string…`); returns `string`.*

Returns whether ``${r.stage` is `"skipped" ? "-" : r.ok ? "✓" : "✗"} ${r.stage.padEnd(9)} ${r.summary}${r.d…`.

*Source: [gen-fast.ts:1011–1013](../../../../packages/vibestack/src/gen-fast.ts#L1011-L1013)*
