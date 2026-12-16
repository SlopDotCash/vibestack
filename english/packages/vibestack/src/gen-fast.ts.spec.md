# gen-fast.ts

*Source: [packages/vibestack/src/gen-fast.ts](../../../../packages/vibestack/src/gen-fast.ts) · TypeScript · rev `18b17795b8dc`*

## Data Shapes & Contracts

### `GenManifestOutput` *(Data Shape)* · [gen-fast.ts:78–81](../../../../packages/vibestack/src/gen-fast.ts#L78-L81)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required |
| **entries** | list of `[string, string]` or none | required |

### `GenManifest` *(Data Shape)* · [gen-fast.ts:83–87](../../../../packages/vibestack/src/gen-fast.ts#L83-L87)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | same type as `GEN_MANIFEST_VERSION` | required |
| **key** | text | required |
| **outputs** | list of `GenManifestOutput` | required |

### `Result` *(Data Shape)* · [gen-fast.ts:89–97](../../../../packages/vibestack/src/gen-fast.ts#L89-L97)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ok** | yes/no flag | required |
| **stage** | `"model" \| "always" \| "sometimes" \| "replay" \| "types" \| "proof" \| "test…` | required |
| **summary** | text | required |
| **detail** | text | required |
| **where** | text | optional |
| **rules** | list of `{ file: string; key: string }` | optional |

### `CheckManifest` *(Data Shape)* · [gen-fast.ts:99–111](../../../../packages/vibestack/src/gen-fast.ts#L99-L111)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | same type as `CHECK_MANIFEST_VERSION` | required |
| **root** | text | required |
| **toolDir** | text | required |
| **envKey** | text | required |
| **includeExplore** | yes/no flag | required |
| **toolStamps** | list of `[string, string]` | required |
| **toolchainStamps** | list of `[string, string]` | required |
| **watchedTrees** | `[string, boolean, [string, string][] \| null][]` | required |
| **extraFiles** | list of `[string, string]` | required |
| **results** | list of `Result` | required |
| **next** | text | required |

## Behavior

### `ROOT_FILES_BY_LANG`

| Key | Value |
| :--- | :--- |
| `vibelang` | JS_ROOT_FILES |
| `ts` | JS_ROOT_FILES |
| `specs-only` | JS_ROOT_FILES |
| `rust` | ["Cargo.toml", "Cargo.lock", "rust-toolchain.toml", "rust-toolchain… |
| `python` | ["pyproject.toml", "uv.lock", ".python-version"] |
| `solidity` | ["foundry.toml", "remappings.txt", ".gitmodules"] |
| `solana` | ["Anchor.toml", "Cargo.toml", "Cargo.lock", "rust-toolchain.toml", … |
| `swift` | ["Package.swift", "Package.resolved"] |
| `kotlin` | ["settings.gradle", "settings.gradle.kts", "build.gradle", "build.g… |

*Source: [gen-fast.ts:27–37](../../../../packages/vibestack/src/gen-fast.ts#L27-L37)*

### `ext`

Calls `path.extname(import.meta.filename)`.

*Source: [gen-fast.ts:40](../../../../packages/vibestack/src/gen-fast.ts#L40)*

### `POLYGLOT_TOOL_FILES`

| Key | Value |
| :--- | :--- |
| `[`gen/rust${ext}`]` | ["rust", "solana"] |
| `[`gen/python${ext}`]` | ["python"] |
| `[`gen/solidity${ext}`]` | ["solidity"] |
| `[`gen/solana${ext}`]` | ["solana"] |
| `[`targets/rust${ext}`]` | ["rust", "solana"] |
| `[`targets/rust-inputs${ext}`]` | ["rust", "solana"] |
| `[`targets/python${ext}`]` | ["python"] |
| `[`targets/solidity${ext}`]` | ["solidity"] |
| `[`targets/solana${ext}`]` | ["solana"] |
| `[`targets/solana-idl${ext}`]` | ["solana"] |
| `[`targets/swift${ext}`]` | ["swift"] |
| `[`targets/kotlin${ext}`]` | ["kotlin"] |
| `[`lint-polyglot${ext}`]` | ["rust", "python", "solidity", "solana", "swift", "kotlin"] |

*Source: [gen-fast.ts:42–56](../../../../packages/vibestack/src/gen-fast.ts#L42-L56)*

### `digest(text)`

*Takes `text` (text).*

Delegates to `createHash("sha256").update(text).digest("hex")`.

*Source: [gen-fast.ts:72](../../../../packages/vibestack/src/gen-fast.ts#L72)*

### `sha(parts)`

*Takes `parts` (list of text).*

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

*Takes `langs` (set of `TargetLang`); returns list of text.*

- Sets the files to `new Set<string>()`.
- Walks through each language in the langs:
  - Walks through each name in the entry for the language in ROOT_FILES_BY_LANG:
    - Adds the name to the files.
- Returns `[...files]`.

*Source: [gen-fast.ts:113–119](../../../../packages/vibestack/src/gen-fast.ts#L113-L119)*

### `statInfo(file, follow?)`

*Takes `file` (text) and optional `follow` (yes/no flag); returns optional `{ stamp: string; ctimeMs: number; isFile: boolean; isDir: boolean; isLink: boolean; }`.*

Sets `s` to `fs.statSync(file, { bigint: true, throwIfNoEntry: false })` when the follow exists, otherwise `fs.lstatSync(…`, then returns nothing (`undefined`) when `s` is missing, otherwise returns an object containing `stamp`, `ctimeMs`, `isFile`, and `isDir`.

*Source: [gen-fast.ts:121–133](../../../../packages/vibestack/src/gen-fast.ts#L121-L133)*

### `stampOf(file, follow?, clock?)`

*Takes `file` (text), optional `follow` (yes/no flag), and optional `clock` (`{ maxCtimeMs: number }`); returns text.*

```mermaid
flowchart TD
    s1(["stampOf"])
    s2["statInfo(file, follow)"]
    s1 --> s2
    s3{"the info is missing?"}
    s2 --> s3
    s4["Return"]
    s3 -- "Yes" --> s4
    s5{"the clock exists and the info's ctime milli…?"}
    s3 --> s5
    s6["clock.maxCtimeMs = info.ctimeMs"]
    s5 -- "Yes" --> s6
    s7{"info.isLink?"}
    s5 --> s7
    s8["Handle branch"]
    s7 -- "Yes" --> s8
    s9(["Return ${info.isFile ? f : info.isDir ? d …"])
    s7 --> s9
```

- Calls `statInfo(file, follow)`.
- Returns "" if the info is missing.
- If the clock exists and the info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = info.ctimeMs`.
- When `info.isLink`:
  - Tries to returns ``l:${info.stamp}:${fs.readlinkSync(file)}``; if that fails, returns ``l:${info.stamp}``.
- Returns ``${info.isFile ? "f" : info.isDir ? "d" : "o"}:${info.stamp}``.

*Source: [gen-fast.ts:135–143](../../../../packages/vibestack/src/gen-fast.ts#L135-L143)*

### `stampEntrySafe(file, clock?)`

*Takes `file` (text) and optional `clock` (`{ maxCtimeMs: number }`); returns optional text.*

```mermaid
flowchart TD
    s1(["stampEntrySafe"])
    s2["statInfo(file, false)"]
    s1 --> s2
    s3{"the info is missing?"}
    s2 --> s3
    s4["Return"]
    s3 -- "Yes" --> s4
    s5{"the clock exists and the info's ctime milli…?"}
    s3 --> s5
    s6["clock.maxCtimeMs = info.ctimeMs"]
    s5 -- "Yes" --> s6
    s7{"info.isLink?"}
    s5 --> s7
    s8["statInfo(file, true)"]
    s7 -- "Yes" --> s8
    s9(["Return ${info.isFile ? f : info.isDir ? d …"])
    s7 --> s9
```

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

*Takes `dir` (text), `skipRootExtras` (yes/no flag), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]` or none.*

- Calls `statInfo(dir, false)`.
- Returns nothing (`null`) if `!info?.isDir`.
- If the clock exists and the info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = info.ctimeMs`.
- Sorts `fs.readdirSync(dir).filter((name) => !skipRootExtras || (name !== "traces" && name !== "proof"))`.
- Transforms each item of the names.

*Source: [gen-fast.ts:162–168](../../../../packages/vibestack/src/gen-fast.ts#L162-L168)*

### `sameManifestOutputs(a, b)`

*Takes `a` (list of `GenManifestOutput`) and `b` (list of `GenManifestOutput`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["sameManifestOutputs"])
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

*Takes optional `ownerCfg` (`ResolvedOwnerConfig`) and optional `activeLangs` (set of `TargetLang`); returns list of text.*

```mermaid
flowchart TD
    s1(["manifestFilesFor"])
    s2["Set langs"]
    s1 --> s2
    s3{"the langs is missing?"}
    s2 --> s3
    s4["Return OWNER_MANIFEST_FILES"]
    s3 -- "Yes" --> s4
    s5["Set files"]
    s3 --> s5
    s6["For each lang in langs"]
    s5 --> s6
    s7(["Return files.size 0 ? [...files].sort() : …"])
    s6 --> s7
```

- Sets the langs to `ownerCfg?.targets` (falling back to the active langs).
- Returns the owner manifest files (`OWNER_MANIFEST_FILES`) if the langs is missing.
- Sets the files to `new Set<string>()`.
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

*Takes `specConfig` (`ResolvedVibestackConfig["spec"]`); returns map from text to `ResolvedOwnerConfig`.*

- Sets the by directory to `new Map<string, ResolvedOwnerConfig>()`.
- Walks through each owner config in `Object.values(specConfig.ownerConfigs)`:
  - Saves its directory in the by directory.
- Returns the by directory.

*Source: [gen-fast.ts:197–203](../../../../packages/vibestack/src/gen-fast.ts#L197-L203)*

### `containerDirsOf(root, specConfig)`

*Takes `root` (text) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns list of text.*

```mermaid
flowchart TD
    s1(["containerDirsOf"])
    s2["Set containers"]
    s1 --> s2
    s3["For each dir in Object.values(specConfig.owne…"]
    s2 --> s3
    s4["For each conventional in [apps, packages]"]
    s3 --> s4
    s5["Sorts [...containers]"]
    s4 --> s5
```

- Sets the containers to `new Set<string>()`.
- Walks through each directory in `Object.values(specConfig.owners)`:
  - Calls `dir.indexOf("/")`.
  - If the slash exceeds 0, calls `containers.add(dir.slice(0, slash))`.
- Walks through each conventional in `["apps", "packages"]`:
  - If `fs.existsSync(path.join(root, conventional))`, adds the conventional to the containers.
- Sorts `[...containers]`.

*Source: [gen-fast.ts:205–215](../../../../packages/vibestack/src/gen-fast.ts#L205-L215)*

### `hasAnyOwnerManifest(absDir, manifests?)`

*Takes `absDir` (text) and optional `manifests` (list of text); returns yes/no flag.*

Checks whether any item in the manifests satisfies `fs.existsSync(path.join(absDir, file))`.

*Source: [gen-fast.ts:217–219](../../../../packages/vibestack/src/gen-fast.ts#L217-L219)*

### `isUnownedConventionalDir(root, dir, specDir)`

*Takes `root` (text), `dir` (text), and `specDir` (text); returns yes/no flag.*

Builds a temporary path alongside the destination, then returns whether `Boolean(fs.statSync(full, { throwIfNoEntry: false })?.isDirectory())` and `hasAnyOwnerManife…`.

*Source: [gen-fast.ts:221–226](../../../../packages/vibestack/src/gen-fast.ts#L221-L226)*

### `fastCodeDirs(root, specConfig)`

*Takes `root` (text) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns list of text.*

```mermaid
flowchart TD
    s1(["fastCodeDirs"])
    s2["Builds path from root / specConfig.dir"]
    s1 --> s2
    s3["Set claimed"]
    s2 --> s3
    s4["Set owners"]
    s3 --> s4
    s5{"fs.existsSync(specRoot)?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["For each cfg in Object.values(specConfig.owne…"]
    s5 --> s7
    s8(["Return [, ...[...owners].sort()]"])
    s7 --> s8
```

- Builds a temporary path alongside the destination.
- Sets the claimed to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Sets the owners to `new Set<string>()`.
- When `fs.existsSync(specRoot)`:
  - Walks through each name in `fs.readdirSync(specRoot)`:
    - When `!(isExcludedSpecPath(`${specConfig.dir}/${name}`, specConfig))`:
      - Calls `Object.hasOwn(specConfig.owners, name)`.
      - When the is declared exists:
        - Sets the declared to `specConfig.owners[name]`.
        - When the declared exists:
          - Builds a temporary path alongside the destination.
          - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, adds ``${declared}/`` to the owners.
          - Skips to the next iteration.
      - Filters `[`apps/${name}`, `packages/${name}`]` ((dir) => !claimed.has(dir)).
      - Finds the entry in the candidates where `isUnownedConventionalDir(root, dir, specConfig.dir)`.
      - If the found exists, adds ``${found}/`` to the owners.
- Walks through each config in `Object.values(specConfig.ownerConfigs)`:
  - When `cfg.dir`:
    - Builds a temporary path alongside the destination.
    - If `fs.statSync(full, { throwIfNoEntry: false })?.isDirectory()` and `!fs.existsSync(path.join(full, specConfig.dir))`, adds ``${cfg.dir}/`` to the owners.
- Returns `["", ...[...owners].sort()]`.

*Source: [gen-fast.ts:228–258](../../../../packages/vibestack/src/gen-fast.ts#L228-L258)*

### `toolDirStamps(includeLib, activeLangs, clock?)`

*Takes `includeLib` (yes/no flag), `activeLangs` (set of `TargetLang`), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["toolDirStamps"])
    s2["Set entries"]
    s1 --> s2
    s3["For each dir in TOOL_DIRS"]
    s2 --> s3
    s4["Builds path from import.meta.dirname / std"]
    s3 --> s4
    s5{"fs.existsSync(stdDir)?"}
    s4 --> s5
    s6["Appends [dir:std, stampOf(stdDir, true, clo…"]
    s5 -- "Yes" --> s6
    s7{"the include lib exists?"}
    s5 --> s7
    s8["Builds path from import.meta.dirname / proo…"]
    s7 -- "Yes" --> s8
    s9(["Return entries"])
    s7 --> s9
```

- Sets the entries to an empty list.
- Walks through each directory in the tool dirs (`TOOL_DIRS`):
  - Builds a temporary path alongside the destination.
  - Calls `stampOf(full, true, clock)`.
  - When the directory stamp exists:
    - Appends `[`dir:${dir}`, dirStamp]` to the entries.
    - Walks through each name in `fs.readdirSync(full).sort()`:
      - When the name ends with ext:
        - Sets the direction to ``${dir}/${name}`` when the directory exists, otherwise the name.
        - When `!(rel === `selftest${ext}` || rel === `remote-cache${ext}`)`:
          - Sets the required langs to the entry for the direction in POLYGLOT_TOOL_FILES.
          - If `!(requiredLangs && !requiredLangs.some((lang) => activeLangs.has(lang)))`, appends `[rel, stampOf(path.join(full, name), true, clock)]` to the entries.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(stdDir)`:
  - Appends `["dir:std", stampOf(stdDir, true, clock)]` to the entries.
  - Walks through each name in `fs.readdirSync(stdDir, { recursive: true, encoding: "utf8" …`:
    - Appends `[`std/${name}`, stampOf(path.join(stdDir, name), true, cloc…` to the entries.
- When the include lib exists:
  - Builds a temporary path alongside the destination.
  - Appends `["proof/lib.dfy", stampOf(lib, true, clock)]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:260–288](../../../../packages/vibestack/src/gen-fast.ts#L260-L288)*

### `findPackageDir(realExe, pkgName, scopeDir?)`

*Takes `realExe` (text), `pkgName` (text), and optional `scopeDir` (text); returns optional `{ dir: string; pkg?: Record<string, unknown>; }`.*

```mermaid
flowchart TD
    s1(["findPackageDir"])
    s2["Gets the parent directory of realExe"]
    s1 --> s2
    s3["Set direct"]
    s2 --> s3
    s4{"fs.existsSync(direct)?"}
    s3 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6["For let dir = binDir; dir !== path.dirname(di…"]
    s4 --> s6
    s7(["Return undefined"])
    s6 --> s7
```

- Gets the parent directory of `realExe`.
- Sets the direct to `scopeDir ? path.resolve(binDir, "..", scopeDir, pkgName.split("/")[1], "package.jso…`.
- When `fs.existsSync(direct)`:
  - Tries the following:
    - Calls `fs.realpathSync(path.dirname(direct))`.
    - Parses `fs.readFileSync(path.join(dir, "package.json"), "utf8")` as JSON.
    - Returns `dir` and `pkg`.
    On failure: handles it with ``.
- For let dir = binDir; dir !== path.dirname(dir); dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(candidate)`:
    - Tries the following:
      - Parses `fs.readFileSync(candidate, "utf8")` as JSON.
      - Returns `dir` and `pkg` if the package's name is the package name.
      On failure: handles it with ``.
- Returns nothing (`undefined`).

*Source: [gen-fast.ts:290–311](../../../../packages/vibestack/src/gen-fast.ts#L290-L311)*

### `quintFastStamps(root, clock?)`

*Takes `root` (text) and optional `clock` (`{ maxCtimeMs: number }`); returns optional list of text.*

```mermaid
flowchart TD
    s1(["quintFastStamps"])
    s2["findBin(quint, root)"]
    s1 --> s2
    s3{"the exe is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["stampOf(exe, false, clock)"]
    s3 --> s5
    s6{"the exe stamp is missing?"}
    s5 --> s6
    s7["Return undefined"]
    s6 -- "Yes" --> s7
    s8["Set real exe"]
    s6 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
    s10["stampOf(realExe, true, clock)"]
    s9 --> s10
    s11{"the real stamp is missing?"}
    s10 --> s11
    s12["Return undefined"]
    s11 -- "Yes" --> s12
    s13["Set stamps"]
    s11 --> s13
    s14["findPackageDir(realExe, @informalsystems/quin…"]
    s13 --> s14
    s15{"the found exists?"}
    s14 --> s15
    s16["Builds path from found.dir / package.json"]
    s15 -- "Yes" --> s16
    s17["For let dir = path.dirname(exe); dir !== path…"]
    s15 --> s17
    s18["For let dir = path.resolve(root); dir !== pat…"]
    s17 --> s18
    s19(["Return stamps"])
    s18 --> s19
```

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
  - Builds a temporary path alongside the destination.
  - Appends the manifest path to the stamps.
  - Sets the bin field to `found.pkg?.bin`.
  - Sets the bin entry to the bin field when the bin field is a string, otherwise `binField?.quint`.
  - When the bin entry is a string:
    - Resolves path from `found.dir` / `binEntry`.
    - Appends the entry to the stamps.
  - Builds a temporary path alongside the destination.
  - Appends the CLI commands to the stamps.
  - Builds a temporary path alongside the destination.
  - Appends the binary manager to the stamps.
- For let dir = path.dirname(exe); dir !== path.dirname(dir); dir = path.dirname(dir):
  - Sets the mod yaml to `path.join(dir, ".modules.yaml")` when `path.basename(dir)` is "node_modules", otherwise `path.join…`.
  - When `fs.existsSync(modYaml)`:
    - Appends the mod yaml to the stamps.
    - Exits the loop.
- For let dir = path.resolve(root); dir !== path.dirname(dir); dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(lock)`:
    - Appends the lock to the stamps.
    - Exits the loop.
- Returns the stamps.

*Source: [gen-fast.ts:313–352](../../../../packages/vibestack/src/gen-fast.ts#L313-L352)*

### `lscFastStamps(root, clock?)`

*Takes `root` (text) and optional `clock` (`{ maxCtimeMs: number }`); returns optional list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["lscFastStamps"])
    s2["findBin(lsc, root)"]
    s1 --> s2
    s3{"the exe is missing?"}
    s2 --> s3
    s4["Return [[lsc, ]]"]
    s3 -- "Yes" --> s4
    s5["Set entries"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7(["Return entries"])
    s6 --> s7
```

- Calls `findBin("lsc", root)`.
- Returns `[["lsc", ""]]` if the exe is missing.
- Sets the entries to `[["lsc:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- Tries the following:
  - Calls `fs.realpathSync(exe)`.
  - Appends `["lsc:real", `${realExe}|${stampOf(realExe, true, clock)}`]` to the entries.
  - Calls `findPackageDir(realExe, "lemmascript")`.
  - Returns nothing (`undefined`) if the found is missing.
  - Builds a temporary path alongside the destination.
  - Appends `["lsc:pkg", stampOf(pkgPath, true, clock)]` to the entries.
  - Builds a temporary path alongside the destination.
  - Appends `["lsc:dist-dir", stampOf(distDir, true, clock)]` to the entries.
  - Walks through each name in `fs.readdirSync(distDir).filter((f) => f.endsWith(".js")).so…`:
    - Appends `[`lsc:dist/${name}`, stampOf(path.join(distDir, name), true…` to the entries.
  On failure:
    - Returns nothing (`undefined`).
- Returns the entries.

*Source: [gen-fast.ts:354–374](../../../../packages/vibestack/src/gen-fast.ts#L354-L374)*

### `findPlaywrightCoreDir(root)`

*Takes `root` (text); returns optional text.*

- Tries the following:
  - Calls `createRequire(import.meta.url)`.
  - Calls `req.resolve("playwright/package.json")`.
  - Gets the parent directory of `createRequire(pwPkg).resolve("playwright-core")`.
  On failure: handles it with ``.
- For let dir = path.resolve(root); ; dir = path.dirname(dir):
  - Builds a temporary path alongside the destination.
  - Returns the candidate if `fs.existsSync(path.join(candidate, "browsers.json"))`.
  - Returns nothing (`undefined`) if the directory is `path.dirname(dir)`.

*Source: [gen-fast.ts:376–387](../../../../packages/vibestack/src/gen-fast.ts#L376-L387)*

### `chromiumFastStamps(root, clock?)`

*Takes `root` (text) and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["chromiumFastStamps"])
    s2["Set entries"]
    s1 --> s2
    s3["Set chrome"]
    s2 --> s3
    s4{"the chrome exists?"}
    s3 --> s4
    s5["Appends [chrome:env, ${chrome}/${stampOf(ch…"]
    s4 -- "Yes" --> s5
    s6["findPlaywrightCoreDir(root)"]
    s4 --> s6
    s7{"the pw core directory exists?"}
    s6 --> s7
    s8["Builds path from pwCoreDir / browsers.json"]
    s7 -- "Yes" --> s8
    s9["Set environment browsers"]
    s7 --> s9
    s10["Set cache base"]
    s9 --> s10
    s11["Appends [pw:cache, ${cacheBase}/${cacheBase ?…"]
    s10 --> s11
    s12{"the cache base exists and fs.existsSync(cac…?"}
    s11 --> s12
    s13["Handle branch"]
    s12 -- "Yes" --> s13
    s14(["Return entries"])
    s12 --> s14
```

- Sets the entries to an empty list.
- Sets the chrome to the process's environment chrome.
- If the chrome exists, appends `["chrome:env", `${chrome}|${stampOf(chrome, true, clock)}`]` to the entries.
- Calls `findPlaywrightCoreDir(root)`.
- When the pw core directory exists:
  - Builds a temporary path alongside the destination.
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

*Takes `file` (text); returns optional text.*

- Tries the following:
  - Calls `fs.statSync(file)`.
  - Returns nothing (`undefined`) if `!st.isFile()` or the st's size exceeds 8192.
  - Reads file `file`.
  - Calls `text.match(/(?:^|[\s"'=])((?:\/|[A-Za-z]:[\\/])[^\s"'`]*?dotnet(?:\.exe)?)(?=[\s"'`]|$)…`.
  - Returns `match?.[1]`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [gen-fast.ts:417–427](../../../../packages/vibestack/src/gen-fast.ts#L417-L427)*

### `dafnyFastStamps(_root, clock?)`

*Takes `_root` (text) and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["dafnyFastStamps"])
    s2["findDafny()"]
    s1 --> s2
    s3{"the exe is missing?"}
    s2 --> s3
    s4["Return [[dafny, ]]"]
    s3 -- "Yes" --> s4
    s5["Set entries"]
    s3 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7(["Return entries"])
    s6 --> s7
```

- Calls `findDafny()`.
- Returns `[["dafny", ""]]` if the exe is missing.
- Sets the entries to `[["dafny:exe", `${exe}|${stampOf(exe, false, clock)}`]]`.
- Tries the following:
  - Calls `fs.realpathSync(exe)`.
  - Appends `["dafny:real", `${realExe}|${stampOf(realExe, true, clock)}…` to the entries.
  - Gets the parent directory of `realExe`.
  - Builds a temporary path alongside the destination.
  - Checks whether `dll` exists.
  - If the has dll exists, appends `["dafny:dll", stampOf(dll, true, clock)]` to the entries.
  - Resolves path from `dir` / `".."` / `"libexec"` / `"Dafny.dll"`.
  - Checks whether `libexecDll` exists.
  - If the has libexec exists, appends `["dafny:libexec", stampOf(libexecDll, true, clock)]` to the entries.
  - Sets the dotnet to whether `wrapperDotnet(exe) ?? wrapperDotnet(realExe) ?? ((hasDll || hasLibexec) ? onPath("d…`.
  - If the dotnet exists, appends `["dafny:dotnet", `${dotnet}|${stampOf(dotnet, true, clock)}…` to the entries.
  - Helper **`preferredZ3(name)`** — Returns `name.includes("4.12.1") ? 0 : name.includes("4.8.5") ? 1 : 2`.
  - Calls `[dir, path.resolve(dir, "..", "libexec")] .map((d) => path.join(d, "z3", "bin")) .filte…`.
  - Builds a temporary path alongside the destination.
  - Calls `(() => { if (!fs.statSync(besideZ3, { throwIfNoEntry: false })?.isFile()) return false;…`.
  - Finds the entry in `[...bundledZ3, ...(besideOk ? [besideZ3] : []), ...(onPath("z3") ? [onPath("z3")!] : [])]` where `fs.existsSync(p)`.
  - If the z3 exists, appends `["dafny:z3", `${z3}|${stampOf(z3, true, clock)}`]` to the entries.
  On failure:
    - Appends `["dafny:real", ""]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:429–464](../../../../packages/vibestack/src/gen-fast.ts#L429-L464)*

### `evaluatorFastStamps(clock?)`

*Takes optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["evaluatorFastStamps"])
    s2["Set home"]
    s1 --> s2
    s3{"the home is not absolute?"}
    s2 --> s3
    s4["Return [[quint-home, home]]"]
    s3 -- "Yes" --> s4
    s5["stampOf(home, false, clock)"]
    s3 --> s5
    s6{"the home stamp is missing?"}
    s5 --> s6
    s7["Return [[quint-home, ]]"]
    s6 -- "Yes" --> s7
    s8["Set entries"]
    s6 --> s8
    s9["Protected scope + error handlers"]
    s8 --> s9
    s10(["Return entries"])
    s9 --> s10
```

- Sets the home to the process's environment quint home (falling back to `path.join(os.homedir(), ".quint")`).
- Returns `[["quint-home", home]]` if the home is not absolute.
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

*Takes `name` (text), `root` (text), and optional `clock` (`{ maxCtimeMs: number }`); returns `[string, string]`.*

- Calls `findBin(name, root)`.
- Returns `[`bin:${name}`, ""]` if the exe is missing.
- Sets the real to "".
- Tries to updates the real to `fs.realpathSync(exe)`; if that fails, handles it with ``.
- Returns `[`bin:${name}`, `${exe}|${stampOf(exe, false, clock)}|${real}|${real ? stampOf(real, true…`.

*Source: [gen-fast.ts:481–487](../../../../packages/vibestack/src/gen-fast.ts#L481-L487)*

### `specFileStamps(root, specConfig, clock?)`

*Takes `root` (text), `specConfig` (`ResolvedVibestackConfig["spec"]`), and optional `clock` (`{ maxCtimeMs: number }`); returns optional list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["specFileStamps"])
    s2["Builds path from root / specConfig.dir"]
    s1 --> s2
    s3["statInfo(dir, false)"]
    s2 --> s3
    s4{"the root info is missing or rootInfo.isLink…?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6{"the clock exists and the root info's ctime …?"}
    s4 --> s6
    s7["clock.maxCtimeMs = rootInfo.ctimeMs"]
    s6 -- "Yes" --> s7
    s8["Set entries"]
    s6 --> s8
    s9["Set stack"]
    s8 --> s9
    s10["For stack.length"]
    s9 --> s10
    s11{"the entries' length is missing?"}
    s10 --> s11
    s12["Return undefined"]
    s11 -- "Yes" --> s12
    s13["Sorts entries"]
    s11 --> s13
    s14(["Return entries"])
    s13 --> s14
```

- Builds a temporary path alongside the destination.
- Calls `statInfo(dir, false)`.
- Returns nothing (`undefined`) if the root info is missing or `rootInfo.isLink` or the root info's is directory is missing.
- If the clock exists and the root info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Sets the entries to an empty list.
- Sets the stack to `[dir]`.
- While `stack.length`:
  - Calls `stack.pop()`.
  - Walks through each item in `fs.readdirSync(folder, { withFileTypes: true })`:
    - Builds a temporary path alongside the destination.
    - Calls `path.relative(root, full).replaceAll(path.sep, "/")`.
    - When `!(isExcludedSpecPath(rel, specConfig))`:
      - Returns nothing (`undefined`) if `item.isSymbolicLink()`.
      - When `item.isDirectory()`:
        - Appends the full to the stack.
      - Otherwise:
        - If `item.isFile()` and its name ends with ".md", appends `[rel, stampOf(full, false, clock)]` to the entries.
- Returns nothing (`undefined`) if the entries' length is missing.
- Sorts `entries`.
- Returns the entries.

*Source: [gen-fast.ts:489–510](../../../../packages/vibestack/src/gen-fast.ts#L489-L510)*

### `containerStamps(root, specConfig, activeLangs, clock?)`

*Takes `root` (text), `specConfig` (`ResolvedVibestackConfig["spec"]`), `activeLangs` (set of `TargetLang`), and optional `clock` (`{ maxCtimeMs: number }`); returns list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["containerStamps"])
    s2["Set out"]
    s1 --> s2
    s3["ownerConfigByDir(specConfig)"]
    s2 --> s3
    s4["Set candidates"]
    s3 --> s4
    s5["For each container in containerDirsOf(root, s…"]
    s4 --> s5
    s6["For each rel in [...candidates].sort()"]
    s5 --> s6
    s7(["Return out"])
    s6 --> s7
```

- Sets the out to an empty list.
- Calls `ownerConfigByDir(specConfig)`.
- Sets the candidates to `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each container in `containerDirsOf(root, specConfig)`:
  - Builds a temporary path alongside the destination.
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

*Takes `root` (text); returns optional `{ key: string; dirs: string[]; maxCtimeMs: number; }`.*

```mermaid
flowchart TD
    s1(["genManifestInputs"])
    s2["Set clock"]
    s1 --> s2
    s3["quintFastStamps(root, clock)"]
    s2 --> s3
    s4{"the quint stamps is missing?"}
    s3 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["loadConfig(root)"]
    s4 --> s6
    s7["specFileStamps(root, config.spec, clock)"]
    s6 --> s7
    s8{"the spec stamps is missing?"}
    s7 --> s8
    s9["Return undefined"]
    s8 -- "Yes" --> s9
    s10["fastCodeDirs(root, config.spec)"]
    s8 --> s10
    s11["activeTargetOwners(root, config, dirs)"]
    s10 --> s11
    s12["ownerConfigByDir(config.spec)"]
    s11 --> s12
    s13["Set owner stamps"]
    s12 --> s13
    s14["For each dir in dirs"]
    s13 --> s14
    s15["toolDirStamps(false, langs, clock)"]
    s14 --> s15
    s16["containerStamps(root, config.spec, langs, clo…"]
    s15 --> s16
    s17["rootFilesForLangs(langs)"]
    s16 --> s17
    s18["Set config stamps"]
    s17 --> s18
    s19["sha( gen-manifest-v3, import.meta.dirname, JS…"]
    s18 --> s19
    s20(["Return { key, dirs, maxCtimeMs: clock.maxC…"])
    s19 --> s20
```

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
      - Builds a temporary path alongside the destination.
      - Appends `[path.relative(root, file), stampOf(file, true, clock)]` to the owner stamps.
- Calls `toolDirStamps(false, langs, clock)`.
- Calls `containerStamps(root, config.spec, langs, clock)`.
- Calls `rootFilesForLangs(langs)`.
- Sets the config stamps to `[ ["vibestack.json", stampOf(path.join(root, "vibestack.json"), true, clock)], ...r…`.
- Calls `sha( "gen-manifest-v3", import.meta.dirname, JSON.stringify(tools), JSON.stringify(quin…`.
- Returns `{ key, dirs, maxCtimeMs: clock.maxCtimeMs }`.

*Source: [gen-fast.ts:542–587](../../../../packages/vibestack/src/gen-fast.ts#L542-L587)*

### `writeGenManifest(root, beforeKey, startedAtMs)`

*Takes `root` (text), `beforeKey` (text), and `startedAtMs` (number).*

- Tries the following:
  - Calls `genManifestInputs(root)`.
  - Returns if the after is missing or the after's key is not the before key or the after's maximum ctime milliseconds is at least the started at milliseconds.
  - Sets the clock to `{ maxCtimeMs: 0 }`.
  - Transforms each item of the after's dirs.
  - Builds a temporary path alongside the destination.
  - Sets the manifest to an object containing `version`, `key`, and `outputs`.
  - Calls `writeWhole(manifestPath, JSON.stringify(manifest))`.
  On failure: handles it with ``.

*Source: [gen-fast.ts:589–599](../../../../packages/vibestack/src/gen-fast.ts#L589-L599)*

### `tryFastGen(root)`

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["tryFastGen"])
    s2["Set cache directory"]
    s1 --> s2
    s3["Protected scope + error handlers"]
    s2 --> s3
    s4["Builds path from cacheDir / gen-manifest.json"]
    s3 --> s4
    s5{"!fs.existsSync(manifestPath)?"}
    s4 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Builds path from cacheDir / lock"]
    s5 --> s7
    s8["tryLock(lockFile)"]
    s7 --> s8
    s9{"the release is a number?"}
    s8 --> s9
    s10["Return false"]
    s9 -- "Yes" --> s10
    s11["Protected scope + error handlers"]
    s9 --> s11
```

- Sets the cache directory to nothing (`undefined`).
- Tries to updates the cache directory to `cacheDirectory(root)`; if that fails, returns false.
- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(manifestPath)`.
- Builds a temporary path alongside the destination.
- Calls `tryLock(lockFile)`.
- Returns false if the release is a number.
- Tries the following:
  - Calls `genManifestInputs(root)`.
  - Returns false if the before is missing or the before's maximum ctime milliseconds is at least the performance's time origin.
  - Parses `fs.readFileSync(manifestPath, "utf8")` as JSON.
  - Returns false if the saved's version is not the gen manifest version (`GEN_MANIFEST_VERSION`) or the saved's key is not the before's key or the saved's outputs is not an array.
  - Sets the out clock to `{ maxCtimeMs: 0 }`.
  - Transforms each item of the before's dirs.
  - Returns false if the out clock's maximum ctime milliseconds is at least the performance's time origin.
  - Delegates to `sameManifestOutputs(saved.outputs, actual)`.
  On failure:
    - Returns false.
  Always afterwards: calls `release()`.

*Source: [gen-fast.ts:601–623](../../../../packages/vibestack/src/gen-fast.ts#L601-L623)*

### `snapshotTree(dir, recursive, skipNames, clock?)`

*Takes `dir` (text), `recursive` (yes/no flag), `skipNames` (set of text), and optional `clock` (`{ maxCtimeMs: number }`); returns optional list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["snapshotTree"])
    s2["statInfo(dir, false)"]
    s1 --> s2
    s3{"the root info is missing?"}
    s2 --> s3
    s4["Return null"]
    s3 -- "Yes" --> s4
    s5{"rootInfo.isLink or the root info's is direc…?"}
    s3 --> s5
    s6["Return undefined"]
    s5 -- "Yes" --> s6
    s7{"the clock exists and the root info's ctime …?"}
    s5 --> s7
    s8["clock.maxCtimeMs = rootInfo.ctimeMs"]
    s7 -- "Yes" --> s8
    s9["Set entries"]
    s7 --> s9
    s10["Set walk(folder, prefix)"]
    s9 --> s10
    s11(["Return walk(dir, ) ? entries : undefined"])
    s10 --> s11
```

- Calls `statInfo(dir, false)`.
- Returns nothing (`null`) if the root info is missing.
- Returns nothing (`undefined`) if `rootInfo.isLink` or the root info's is directory is missing.
- If the clock exists and the root info's ctime milliseconds exceeds the clock's maximum ctime milliseconds, updates `clock.maxCtimeMs = rootInfo.ctimeMs`.
- Sets the entries to an empty list.
- Helper **`walk(folder, prefix)`:**
  - Walks through each item in `fs.readdirSync(folder, { withFileTypes: true }).sort((a, b)…`:
    - When the prefix is not "" and the skip names already contains its name or the skip dirs (`SKIP_DIRS`) already contains its name:
      - Builds a temporary path alongside the destination.
      - Sets the direction to ``${prefix}/${item.name}`` when the prefix exists, otherwise its name.
      - When `item.isSymbolicLink()`:
        - Calls `stampEntrySafe(full, clock)`.
        - Returns false if the stamped is missing.
        - Appends `[rel, stamped]` to the entries.
      - Otherwise:
        - When `item.isDirectory()`:
          - Appends `[`${rel}/`, "d"]` to the entries.
          - Returns false if the recursive exists and `!walk(full, rel)`.
        - Otherwise:
          - Appends `[rel, stampOf(full, false, clock)]` to the entries.
  - Returns true.
- Returns `walk(dir, "") ? entries : undefined`.

*Source: [gen-fast.ts:625–650](../../../../packages/vibestack/src/gen-fast.ts#L625-L650)*

### `skipSetFor(dir, root)`

*Takes `dir` (text) and `root` (text); returns set of text.*

Returns the skip root gen (`SKIP_ROOT_GEN`) if the directory is `path.join(root, "gen")`, then returns the skip proof shared (`SKIP_PROOF_SHARED`) when the directory is `path.join(root, "gen", "proof")`, otherwise returns the skip none (`SKIP_NONE`).

*Source: [gen-fast.ts:656–660](../../../../packages/vibestack/src/gen-fast.ts#L656-L660)*

### `checkEnvKey(frozen)`

*Takes `frozen` (yes/no flag); returns text.*

Delegates to `sha( frozen ? "frozen" : "normal", process.execPath, process.version, process.platform,…`.

*Source: [gen-fast.ts:662–671](../../../../packages/vibestack/src/gen-fast.ts#L662-L671)*

### `hasRootOwnedSpec(root, specConfig)`

*Takes `root` (text) and `specConfig` (`ResolvedVibestackConfig["spec"]`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasRootOwnedSpec"])
    s2["Builds path from root / specConfig.dir"]
    s1 --> s2
    s3{"!fs.existsSync(specRoot)?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Set claimed"]
    s3 --> s5
    s6["For each item in fs.readdirSync(specRoot, { w…"]
    s5 --> s6
    s7(["Return false"])
    s6 --> s7
```

- Builds a temporary path alongside the destination.
- Returns false if `!fs.existsSync(specRoot)`.
- Sets the claimed to `new Set(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each item in `fs.readdirSync(specRoot, { withFileTypes: true })`:
  - When `!(isExcludedSpecPath(`${specConfig.dir}/${item.name}`, specConfig))`:
    - Returns true if `item.isFile()` and its name ends with ".md".
    - When `item.isDirectory()`:
      - When `Object.hasOwn(specConfig.owners, item.name)`:
        - Returns true if `!specConfig.owners[item.name]`.
        - Skips to the next iteration.
      - Checks whether any item in `[`apps/${item.name}`, `packages/${item.name}`]` matches ((dir) => !claimed.has(dir) && isUnownedConventionalDir(root…).
      - Returns true if the has conventional is missing.
- Returns false.

*Source: [gen-fast.ts:673–692](../../../../packages/vibestack/src/gen-fast.ts#L673-L692)*

### `hasSrcIndexHtml(dir)`

*Takes `dir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasSrcIndexHtml"])
    s2["Builds path from dir / src"]
    s1 --> s2
    s3{"!fs.existsSync(srcDir)?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5["Set stack"]
    s3 --> s5
    s6["For stack.length"]
    s5 --> s6
    s7(["Return false"])
    s6 --> s7
```

- Builds a temporary path alongside the destination.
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

*Takes `ownerDir` (text) and `owner` (`ResolvedOwnerConfig`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["ownerHasExploreSetup"])
    s2{"the owner's stages explore is skip?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4{"owner.explore?.command or owner.explore?.ur…?"}
    s2 --> s4
    s5["Return true"]
    s4 -- "Yes" --> s5
    s6{"fs.existsSync(path.join(ownerDir, index.htm…?"}
    s4 --> s6
    s7["Return true"]
    s6 -- "Yes" --> s7
    s8{"fs.existsSync(path.join(ownerDir, test, bom…?"}
    s6 --> s8
    s9["Return true"]
    s8 -- "Yes" --> s9
    s10{"the owner directory has source index html?"}
    s8 --> s10
    s11["Return true"]
    s10 -- "Yes" --> s11
    s12{"the owner's language is neither vibelang no…?"}
    s10 --> s12
    s13["Checks whether any item in NON_TS_PAGE_CAND…"]
    s12 -- "Yes" --> s13
    s14(["Return false"])
    s12 --> s14
```

- Returns false if the owner's stages explore is "skip".
- Returns true if `owner.explore?.command` or `owner.explore?.url` or `owner.explore?.page`.
- Returns true if `fs.existsSync(path.join(ownerDir, "index.html"))`.
- Returns true if `fs.existsSync(path.join(ownerDir, "test", "bombadil.ts"))` or `fs.existsSync(path.join(ownerDir, "tests", "bombadil.ts"))`.
- Returns true if the owner directory has source index html.
- If the owner's language is neither "vibelang" nor "ts", checks whether any item in the non ts page candidates (`NON_TS_PAGE_CANDIDATES`) satisfies `fs.existsSync(path.join(ownerDir, rel))`.
- Returns false.

*Source: [gen-fast.ts:710–720](../../../../packages/vibestack/src/gen-fast.ts#L710-L720)*

### `activeTargetOwners(root, config, knownDirs?)`

*Takes `root` (text), `config` (`ResolvedVibestackConfig`), and optional `knownDirs` (list of text); returns `{ langs: Set<TargetLang>; owners: { lang: TargetLang; relDir: string; absDir: string; }[]; hasExplore: boolean; }`.*

```mermaid
flowchart TD
    s1(["activeTargetOwners"])
    s2["Set langs"]
    s1 --> s2
    s3["Set owners"]
    s2 --> s3
    s4["Set seen"]
    s3 --> s4
    s5["Set has explore"]
    s4 --> s5
    s6["Set record(lang, relDir)"]
    s5 --> s6
    s7["Lists the values of config.spec.ownerConfigs"]
    s6 --> s7
    s8["ownerConfigByDir(config.spec)"]
    s7 --> s8
    s9["Checks whether any item in declared matches (…"]
    s8 --> s9
    s10["hasAnyOwnerManifest(root, manifestFilesFor(co…"]
    s9 --> s10
    s11["hasRootOwnedSpec(root, config.spec)"]
    s10 --> s11
    s12["For each owner in declared"]
    s11 --> s12
    s13["For each dir in knownDirs ?? fastCodeDirs(roo…"]
    s12 --> s13
    s14{"the declared is empty or the has explicit r…?"}
    s13 --> s14
    s15["Handle branch"]
    s14 -- "Yes" --> s15
    s16(["Return { langs, owners, hasExplore }"])
    s14 --> s16
```

- Sets the langs to `new Set<TargetLang>()`.
- Sets the owners to an empty list.
- Sets the seen to `new Set<string>()`.
- Sets the has explore to false.
- Helper **`record(lang, relDir)`:**
  - Adds the language to the langs.
  - Sets the key to ``${lang}\0${relDir}``.
  - Returns if the seen already contains the key.
  - Adds the key to the seen.
  - Appends an object containing `lang` and `absDir` to the owners.
- Lists the values of `config.spec.ownerConfigs`.
- Calls `ownerConfigByDir(config.spec)`.
- Checks whether any item in the declared has directory matches "".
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

*Takes `root` (text), `includeExplore` (yes/no flag), `active` (`ReturnType<typeof activeTargetOwners>`), and optional `clock` (`{ maxCtimeMs: number }`); returns optional list of `[string, string]`.*

```mermaid
flowchart TD
    s1(["collectToolchainStamps"])
    s2["quintFastStamps(root, clock)"]
    s1 --> s2
    s3{"the quint is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Set { langs, owners, hasExplore }"]
    s3 --> s5
    s6["langs.has(vibelang)"]
    s5 --> s6
    s7["Set has ts like"]
    s6 --> s7
    s8["Set entries"]
    s7 --> s8
    s9{"the has ts like exists?"}
    s8 --> s9
    s10["lscFastStamps(root, clock)"]
    s9 -- "Yes" --> s10
    s11["Appends ...dafnyFastStamps(root, clock) to en…"]
    s9 --> s11
    s12{"the has vibelang exists?"}
    s11 --> s12
    s13["Appends binFastStamp(vibelang, root, clock)…"]
    s12 -- "Yes" --> s13
    s14{"the has ts like exists?"}
    s12 --> s14
    s15["Appends binFastStamp(tsc, root, clock) to e…"]
    s14 -- "Yes" --> s15
    s16{"the include explore exists and the has expl…?"}
    s14 --> s16
    s17["Appends [page:environment, pageEnvironment(…"]
    s16 -- "Yes" --> s17
    s18["For each { lang, relDir, absDir } in owners.s…"]
    s16 --> s18
    s19(["Return entries"])
    s18 --> s19
```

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
- Walks through each item in `owners.sort((a, b) => a.lang.localeCompare(b.lang) || a.rel…`:
  - When `POLYGLOT_TARGET_MANIFESTS[lang]` or `!fs.existsSync(absDir)`:
    - Appends `[`target:${lang}:${relDir || "."}:environment`, targetEnvir…` to the entries.
    - Calls `collectTargetFastStamps(lang, absDir, root, clock)`.
    - Walks through each entry (`k` and `v`) in the stamps:
      - Appends `[`target:${lang}:${relDir || "."}:${k}`, v]` to the entries.
- Returns the entries.

*Source: [gen-fast.ts:768–809](../../../../packages/vibestack/src/gen-fast.ts#L768-L809)*

### `collectWatchedTargets(root, dirs, specConfig, workspaceDepDirs, activeLangs)`

*Takes `root` (text), `dirs` (list of text), `specConfig` (`ResolvedVibestackConfig["spec"]`), `workspaceDepDirs` (list of text), and `activeLangs` (set of `TargetLang`); returns `{ trees: [string, boolean][]; extra: string[]; }`.*

- Sets the spec directory to the spec config's directory.
- Calls `ownerConfigByDir(specConfig)`.
- Calls `containerDirsOf(root, specConfig)`.
- Sets the container set to `new Set(containers)`.
- Sets the has cargo language to whether the active langs already contains "rust" or the active langs already contains "solana".
- Sets the has ts like to whether the active langs already contains "vibelang" or the active langs already contains "ts".
- Sets the trees to an empty list.
- Sets the seen trees to `new Set<string>()`.
- Helper **`addTree(dir, recursive)`:**
  - Resolves path from `dir`.
  - Sets the key to ``${abs}\0${recursive ? 1 : 0}``.
  - When the seen trees does not contain the key:
    - Adds the key to the seen trees.
    - Appends `[abs, recursive]` to the trees.
- Sets the extra to an empty list.
- Sets the seen extra to `new Set<string>()`.
- Helper **`addExtra(file)`:**
  - Resolves path from `file`.
  - When the seen extra does not contain the abs:
    - Adds the abs to the seen extra.
    - Appends the abs to the extra.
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
  - Builds a temporary path alongside the destination.
  - Calls `addTree(base, false)`.
  - Calls `addExtra(path.join(base, "test", "__traces__", "bombadil"))`.
  - If the directory exists, calls `addTree(path.join(base, "gen"), true)`.
  - When `fs.existsSync(base)`:
    - Sets the cargo members to `cargoWorkspaceMemberDirs(base)` when the has cargo language exists, otherwise `new Set<string>()`.
    - Walks through each item in `fs.readdirSync(base, { withFileTypes: true }).sort((a, b) =…`:
      - When `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name or its name is "gen":
        - When the directory exists and the container set already contains its name or its name is the root spec top:
          - Sets the direction from root to ``${dir}${item.name}`` when the directory exists, otherwise its name.
          - Sets the is cargo member to whether the cargo members already contains its name and the declared owner dirs does not contain the direction from root and `!fs.existsSyn…`.
          - If the is cargo member exists and `hasAnyOwnerManifest(path.join(base, item.name))`, calls `addTree(path.join(base, item.name), true)`.
- Sets the owner candidates to `new Set<string>(Object.values(specConfig.owners).filter(Boolean))`.
- Walks through each container in the containers:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(dir)`:
    - Walks through each item in `fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>…`:
      - If `item.isDirectory()` or the skip dirs (`SKIP_DIRS`) already contains its name, adds ``${container}/${item.name}`` to the owner candidates.
- Walks through each candidate in `[...ownerCandidates].sort()`:
  - Walks through each file in `manifestFilesFor(byDir.get(candidate), activeLangs)`:
    - Calls `addExtra(path.join(root, candidate, file))`.
  - Calls `addExtra(path.join(root, candidate, specDir))`.
- Resolves path from `root`.
- Walks through each dep in `[...new Set(workspaceDepDirs)].sort()`:
  - Resolves path from `dep`.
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

*Takes `dir` (text) and `realRoot` (text); returns yes/no flag.*

Splits `path.relative(realRoot, dir)` on path.sep, then returns rel[0] === "gen" || rel.at(-1) === "gen.

*Source: [gen-fast.ts:897–900](../../../../packages/vibestack/src/gen-fast.ts#L897-L900)*

### `writeCheckManifest(root, dirs, specConfig, workspaceDepDirs, results, next, checkStartedAtMs, extraObservedFiles?, includeExplore?, frozen?)`

*Takes `root` (text), `dirs` (list of text), `specConfig` (`ResolvedVibestackConfig["spec"]`), `workspaceDepDirs` (list of text), `results` (list of `Result`), `next` (text), `checkStartedAtMs` (number), optional `extraObservedFiles` (list of text), optional `includeExplore` (yes/no flag), and optional `frozen` (yes/no flag).*

```mermaid
flowchart TD
    s1(["writeCheckManifest"])
    s2{"process.env.VIBESTACK_NO_CHECK_MANIFEST?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["Protected scope + error handlers"]
    s2 --> s4
```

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
  - Walks through each `f` in the extra observed files:
    - Resolves path from `f`.
    - When the seen extra does not contain the abs:
      - Adds the abs to the seen extra.
      - Appends the abs to the extra.
  - Sets the watched trees to an empty list.
  - Walks through each entry (`dir` and `recursive`) in the trees:
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), isOutputTree(dir, realRoot) ? u…`.
    - Returns if the snapped is missing.
    - Appends `[dir, recursive, snapped]` to the watched trees.
  - Transforms each item of `extra.sort()`.
  - Returns if the clock's maximum ctime milliseconds is at least the check started at milliseconds.
  - Sets the manifest to an object containing `version`, `root`, and `toolDir`.
  - Calls `writeWhole(path.join(cacheDirectory(root), "check-manifest.json"), JSON.stringify(manif…`.
  On failure: handles it with ``.

*Source: [gen-fast.ts:902–952](../../../../packages/vibestack/src/gen-fast.ts#L902-L952)*

### `tryFastCheck(root, frozen?)`

*Takes `root` (text) and optional `frozen` (yes/no flag); returns optional `{ ok: true; results: Result[]; next: string; }`.*

- Returns nothing (`undefined`) if `process.env.VIBESTACK_NO_CHECK_MANIFEST` or `process.env.SPEC_TESTS`.
- Returns nothing (`undefined`) if `pendingNotes(root)`.
- Sets the cache directory to nothing (`undefined`).
- Tries to updates the cache directory to `cacheDirectory(root)`; if that fails, returns nothing (`undefined`).
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(manifestPath)`.
- Builds a temporary path alongside the destination.
- Calls `tryLock(lockFile)`.
- Returns nothing (`undefined`) if the release is a number.
- Tries the following:
  - Calls `fs.realpathSync(root)`.
  - Parses `fs.readFileSync(manifestPath, "utf8")` as JSON.
  - Returns nothing (`undefined`) if the saved's version is not the check manifest version (`CHECK_MANIFEST_VERSION`) or the saved's root is not the real root or the saved's tool directory is not the import's metadata dirname or the saved's environment key is not `checkEnvKe…`.
  - Sets the clock to `{ maxCtimeMs: 0 }`.
  - Calls `loadConfig(realRoot)`.
  - Calls `activeTargetOwners(realRoot, config)`.
  - Calls `toolDirStamps(true, active.langs, clock)`.
  - Returns nothing (`undefined`) if `!sameEntries(saved.toolStamps, tools)`.
  - Calls `collectToolchainStamps(realRoot, saved.includeExplore, active, clock)`.
  - Returns nothing (`undefined`) if the toolchain is missing or `!sameEntries(saved.toolchainStamps, toolchain)`.
  - Walks through each entry (`file` and `expected`) in the saved's extra files:
    - Returns nothing (`undefined`) if `stampOf(file, true, clock)` is not the expected.
  - Walks through each entry (`dir`, `recursive`, and `expected`) in the saved's watched trees:
    - Calls `snapshotTree(dir, recursive, skipSetFor(dir, realRoot), clock)`.
    - Returns nothing (`undefined`) if the actual is missing.
    - When the expected is not set or the actual is not set:
      - Returns nothing (`undefined`) if the expected is not the actual.
    - Otherwise:
      - Returns nothing (`undefined`) if `!sameEntries(expected, actual)`.
  - Returns nothing (`undefined`) if the clock's maximum ctime milliseconds is at least the performance's time origin.
  - Builds a temporary path alongside the destination.
  - If `fs.existsSync(tracesDir)`, calls `fs.rmSync(tracesDir, { recursive: true, force: true })`.
  - Returns an object containing `ok`, `results`, and `next`.
  On failure:
    - Returns nothing (`undefined`).
  Always afterwards: calls `release()`.

*Source: [gen-fast.ts:954–1009](../../../../packages/vibestack/src/gen-fast.ts#L954-L1009)*

### `showFast(r)`

*Takes `r` (`Pick<Result, "ok" | "summary" | "detail"> & { stage: string…`); returns text.*

Returns whether ``${r.stage` is `"skipped" ? "-" : r.ok ? "✓" : "✗"} ${r.stage.padEnd(9)} ${r.summary}${r.d…`.

*Source: [gen-fast.ts:1011–1013](../../../../packages/vibestack/src/gen-fast.ts#L1011-L1013)*
