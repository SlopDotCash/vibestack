# device-native.ts

*Source: [packages/vibestack/src/device-native.ts](../../../../packages/vibestack/src/device-native.ts) · TypeScript · rev `b49cc6722bea`*

## Overview

```mermaid
flowchart LR
    hasUdlInSrc["hasUdlInSrc"]
    isFile["isFile"]
    cargoHasPackageSection["cargoHasPackageSection"]
    readCargoTomlText["readCargoTomlText"]
    cargoHasUniffiDep["cargoHasUniffiDep"]
    cargoHasUniffiFeature["cargoHasUniffiFeature"]
    resolveUniffiTargetBase["resolveUniffiTargetBase"]
    findUniffiCrateDir["findUniffiCrateDir"]
    isLoopbackHost["isLoopbackHost"]
    normalizeHost["normalizeHost"]
    capacitorDepsHash["capacitorDepsHash"]
    readJsonObject["readJsonObject"]
    planCapacitorDev["planCapacitorDev"]
    findCapacitorConfig["findCapacitorConfig"]
    NativeDeviceError["NativeDeviceError"]
    readCachedHash["readCachedHash"]
    requireTauriContext["requireTauriContext"]
    requireUniffiContext["requireUniffiContext"]
    planTauriDev["planTauriDev"]
    planUniffiDev["planUniffiDev"]
    uniffiAndroidDirs["uniffiAndroidDirs"]
    planCapacitorRelease["planCapacitorRelease"]
    planTauriRelease["planTauriRelease"]
    planUniffiRelease["planUniffiRelease"]
    runNativeDevice["runNativeDevice"]
    hasUdlInSrc --> isFile
    cargoHasPackageSection --> readCargoTomlText
    cargoHasUniffiDep --> readCargoTomlText
    cargoHasUniffiFeature --> readCargoTomlText
    resolveUniffiTargetBase --> readCargoTomlText
    findUniffiCrateDir --> isFile
    isLoopbackHost --> normalizeHost
    capacitorDepsHash --> readJsonObject
    planCapacitorDev --> findCapacitorConfig
    planCapacitorDev --> NativeDeviceError
    planCapacitorDev --> isLoopbackHost
    planCapacitorDev --> capacitorDepsHash
    planCapacitorDev --> readCachedHash
    requireTauriContext --> NativeDeviceError
    requireUniffiContext --> NativeDeviceError
    planTauriDev --> requireTauriContext
    planUniffiDev --> requireUniffiContext
    planUniffiDev --> resolveUniffiTargetBase
    planUniffiDev --> uniffiAndroidDirs
    planCapacitorRelease --> NativeDeviceError
    planTauriRelease --> requireTauriContext
    planUniffiRelease --> requireUniffiContext
    planUniffiRelease --> resolveUniffiTargetBase
    planUniffiRelease --> uniffiAndroidDirs
    runNativeDevice --> NativeDeviceError
    runNativeDevice --> planCapacitorDev
    runNativeDevice --> planTauriDev
    runNativeDevice --> planUniffiDev
```

## Data Shapes & Contracts

### `NativeDeviceError` *(Class)* · [device-native.ts:19–27](../../../../packages/vibestack/src/device-native.ts#L19-L27)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **code** | `NativeDeviceErrorCode` | required, read-only |

### `NativeCommandStep` *(Data Shape)* · [device-native.ts:29–36](../../../../packages/vibestack/src/device-native.ts#L29-L36)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required, read-only |
| **command** | text | required, read-only |
| **args** | list of text | required, read-only |
| **cwd** | text | required, read-only |
| **env** | `Readonly<Record<string, string>>` | optional, read-only |
| **shell** | `false` | required, read-only |

### `NativeDevicePlan` *(Data Shape)* · [device-native.ts:38–49](../../../../packages/vibestack/src/device-native.ts#L38-L49)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `Exclude<NativeMode, "web">` | required, read-only |
| **platform** | `NativePlatform` | required, read-only |
| **appDir** | text | required, read-only |
| **serverUrl** | text | optional, read-only |
| **steps** | list of `NativeCommandStep` | required, read-only |
| **ephemeralConfigPath** | text | optional, read-only |
| **ephemeralConfig** | `Readonly<Record<string, unknown>>` | optional, read-only |
| **depsHash** | text | optional, read-only |
| **depsHashPath** | text | optional, read-only |
| **warning** | text | optional, read-only |

### `CapacitorDevOptions` *(Data Shape)* · [device-native.ts:51–61](../../../../packages/vibestack/src/device-native.ts#L51-L61)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | "ios" or "android" | required, read-only |
| **serverUrl** | text | required, read-only |
| **host** | text | optional, read-only |
| **target** | text | optional, read-only |
| **allowExposure** | yes/no flag | optional, read-only |
| **cacheDir** | text | optional, read-only |
| **capBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### `TauriDevOptions` *(Data Shape)* · [device-native.ts:63–71](../../../../packages/vibestack/src/device-native.ts#L63-L71)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | `NativePlatform` | optional, read-only |
| **target** | text | optional, read-only |
| **ports** | list of number | optional, read-only |
| **adbBin** | text | optional, read-only |
| **cargoBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### `UniffiDevOptions` *(Data Shape)* · [device-native.ts:73–85](../../../../packages/vibestack/src/device-native.ts#L73-L85)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | "ios" or "android" | required, read-only |
| **target** | text | optional, read-only |
| **scheme** | text | optional, read-only |
| **bundleId** | text | optional, read-only |
| **androidActivity** | text | optional, read-only |
| **libraryName** | text | optional, read-only |
| **crateDir** | text | optional, read-only |
| **cargoBin** | text | optional, read-only |
| **adbBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### `NativeStepResult` *(Data Shape)* · [device-native.ts:87–93](../../../../packages/vibestack/src/device-native.ts#L87-L93)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **step** | `NativeCommandStep` | required, read-only |
| **ok** | yes/no flag | required, read-only |
| **exitCode** | number | required, read-only |
| **stdout** | text | required, read-only |
| **stderr** | text | required, read-only |

### `NativeRunOptions` *(Data Shape)* · [device-native.ts:99–119](../../../../packages/vibestack/src/device-native.ts#L99-L119)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **mode** | `NativeMode` | optional, read-only |
| **platform** | `NativePlatform` | optional, read-only |
| **serverUrl** | text | optional, read-only |
| **host** | text | optional, read-only |
| **target** | text | optional, read-only |
| **ports** | list of number | optional, read-only |
| **allowExposure** | yes/no flag | optional, read-only |
| **cacheDir** | text | optional, read-only |
| **capBin** | text | optional, read-only |
| **cargoBin** | text | optional, read-only |
| **adbBin** | text | optional, read-only |
| **scheme** | text | optional, read-only |
| **bundleId** | text | optional, read-only |
| **androidActivity** | text | optional, read-only |
| **libraryName** | text | optional, read-only |
| **crateDir** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |
| **executor** | `NativeCommandExecutor` | optional, read-only |

### `NativeRunResult` *(Data Shape)* · [device-native.ts:121–127](../../../../packages/vibestack/src/device-native.ts#L121-L127)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | `Exclude<NativeMode, "web">` | required, read-only |
| **platform** | `NativePlatform` | required, read-only |
| **plan** | `NativeDevicePlan` | required, read-only |
| **results** | list of `NativeStepResult` | required, read-only |
| **cleanedEphemeralConfig** | yes/no flag | required, read-only |

### `CapacitorReleaseOptions` *(Data Shape)* · [device-native.ts:673–678](../../../../packages/vibestack/src/device-native.ts#L673-L678)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | "ios" or "android" | optional, read-only |
| **capBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### `TauriReleaseOptions` *(Data Shape)* · [device-native.ts:711–716](../../../../packages/vibestack/src/device-native.ts#L711-L716)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | `NativePlatform` | optional, read-only |
| **cargoBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### `UniffiReleaseOptions` *(Data Shape)* · [device-native.ts:745–752](../../../../packages/vibestack/src/device-native.ts#L745-L752)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **appDir** | text | required, read-only |
| **platform** | "ios" or "android" | required, read-only |
| **libraryName** | text | optional, read-only |
| **crateDir** | text | optional, read-only |
| **cargoBin** | text | optional, read-only |
| **runtimePlatform** | `NodeJS.Platform` | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`NativeMode`** | type | "capacitor", "tauri", "uniffi", or "web" | [device-native.ts:9](../../../../packages/vibestack/src/device-native.ts#L9) |
| **`NativePlatform`** | type | "ios", "android", or "desktop" | [device-native.ts:10](../../../../packages/vibestack/src/device-native.ts#L10) |
| **`NativeDeviceErrorCode`** | type | `"NO_CONFIG" \| "UNSUPPORTED_OS" \| "EXPOSURE_REFUSED" \| "UNSUPPORTED_MODE" \| "COMMAND_FAILED" \| "INVALID_OPTION"` | [device-native.ts:11–17](../../../../packages/vibestack/src/device-native.ts#L11-L17) |
| **`NativeCommandExecutor`** | type | function returning async `Omit<NativeStepResult, "step">` | [device-native.ts:95–97](../../../../packages/vibestack/src/device-native.ts#L95-L97) |

## Behavior

### `EXPOSURE`

What serving the app on this computer's networks lets others do.

*Returns `"Anyone on this network can open this server and read the project's files through it while it runs."`.*

Sets the exposure (`EXPOSURE`) to Anyone on this network can open this server and read the project's files through i….

*Source: [device-native.ts:7](../../../../packages/vibestack/src/device-native.ts#L7)*

### `isFile(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

- Tries to delegates to `fs.statSync(filePath).isFile()`; if that fails, returns false.

*Source: [device-native.ts:142–148](../../../../packages/vibestack/src/device-native.ts#L142-L148)*

### `isDir(dirPath)`

*Takes `dirPath` (text); returns yes/no flag.*

- Tries to delegates to `fs.statSync(dirPath).isDirectory()`; if that fails, returns false.

*Source: [device-native.ts:150–156](../../../../packages/vibestack/src/device-native.ts#L150-L156)*

### `findCapacitorConfig(appDir)`

*Takes `appDir` (text); returns optional text.*

- Walks through each name in the capacitor config files (`CAPACITOR_CONFIG_FILES`):
  - Builds a temporary path alongside the destination.
  - Returns the candidate if the candidate is a file.
- Returns nothing (`undefined`).

*Source: [device-native.ts:158–164](../../../../packages/vibestack/src/device-native.ts#L158-L164)*

### `findTauriConfig(appDir)`

*Takes `appDir` (text); returns optional text.*

- Walks through each direction in `[path.join("src-tauri", "tauri.conf.json"), "tauri.conf.jso…`:
  - Builds a temporary path alongside the destination.
  - Returns the candidate if the candidate is a file.
- Returns nothing (`undefined`).

*Source: [device-native.ts:166–172](../../../../packages/vibestack/src/device-native.ts#L166-L172)*

### `hasUdlInSrc(dir)`

*Takes `dir` (text); returns yes/no flag.*

- Builds a temporary path alongside the destination.
- Returns false if the source directory is not a directory.
- Tries to checks whether any item in `fs.readdirSync(srcDir)` satisfies the entry ends with ".udl" and `isFile(path.join(srcDi…`; if that fails, returns false.

*Source: [device-native.ts:174–182](../../../../packages/vibestack/src/device-native.ts#L174-L182)*

### `readCargoTomlText(dir)`

*Takes `dir` (text); returns optional text.*

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if the cargo toml is not a file.
- Tries to read file `cargoToml`; if that fails, returns nothing (`undefined`).

*Source: [device-native.ts:184–192](../../../../packages/vibestack/src/device-native.ts#L184-L192)*

### `cargoHasPackageSection(dir)`

*Takes `dir` (text); returns yes/no flag.*

Calls `readCargoTomlText(dir)`, then delegates to `Boolean(text && /^\s*\[package\]/m.test(text))`.

*Source: [device-native.ts:194–197](../../../../packages/vibestack/src/device-native.ts#L194-L197)*

### `cargoHasUniffiDep(dir)`

*Takes `dir` (text); returns yes/no flag.*

Calls `readCargoTomlText(dir)`, then delegates to `Boolean(text && /^\s*uniffi\s*=/m.test(text))`.

*Source: [device-native.ts:199–202](../../../../packages/vibestack/src/device-native.ts#L199-L202)*

### `cargoHasUniffiFeature(dir)`

*Takes `dir` (text); returns yes/no flag.*

Calls `readCargoTomlText(dir)`, returns false if the text is missing, sets the features block to `/\[features\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`, and delegates to `Boolean(featuresBlock && /^\s*uniffi\s*=/m.test(featuresBlock))`.

*Source: [device-native.ts:204–209](../../../../packages/vibestack/src/device-native.ts#L204-L209)*

### `resolveUniffiTargetBase(crateDir, appDir)`

*Takes `crateDir` (text) and `appDir` (text); returns text.*

```mermaid
flowchart TD
    s1(["resolveUniffiTargetBase"])
    s2["Trims whitespace from process.env.CARGO_TARGE…"]
    s1 --> s2
    s3{"the environment target exists?"}
    s2 --> s3
    s4["Return path.isAbsolute(envTarget) ? envTarg…"]
    s3 -- "Yes" --> s4
    s5{"the crate directory is not the app directory?"}
    s3 --> s5
    s6["readCargoTomlText(appDir)"]
    s5 -- "Yes" --> s6
    s7(["Return target"])
    s5 --> s7
```

- Trims whitespace from `process.env.CARGO_TARGET_DIR`.
- Returns `path.isAbsolute(envTarget) ? envTarget : (path.relative(crateDir, path.resolve(crateDir, …` if the environment target exists.
- When the crate directory is not the app directory:
  - Calls `readCargoTomlText(appDir)`.
  - Returns path.relative(crateDir, path.join(appDir, "target")) || "target if the root toml exists and `/^\s*\[workspace\]/m.test(rootToml)`.
- Returns "target".

*Source: [device-native.ts:211–225](../../../../packages/vibestack/src/device-native.ts#L211-L225)*

### `findUniffiCrateDir(appDir)`

*Takes `appDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["findUniffiCrateDir"])
    s2["isFile(path.join(appDir, uniffi.toml))"]
    s1 --> s2
    s3{"the app directory has udl in source or the …?"}
    s2 --> s3
    s4["Return appDir"]
    s3 -- "Yes" --> s4
    s5["Builds path from appDir / crates"]
    s3 --> s5
    s6{"the crates directory is a directory?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8{"the has root toml exists?"}
    s6 --> s8
    s9["Return appDir"]
    s8 -- "Yes" --> s9
    s10(["Return undefined"])
    s8 --> s10
```

- Calls `isFile(path.join(appDir, "uniffi.toml"))`.
- Returns the app directory if the app directory has udl in source or the has root toml exists and `cargoHasPackageSection(appDir)`.
- Builds a temporary path alongside the destination.
- When the crates directory is a directory:
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(cratesDir, { withFileTypes: true })`; if that fails, updates the entries to an empty list.
  - Sorts `entries.filter((entry) => entry.isDirectory())`.
  - Walks through each entry in the sorted:
    - Builds a temporary path alongside the destination.
    - Returns the crate directory if `isFile(path.join(crateDir, "uniffi.toml"))` or the crate directory has udl in source.
  - When the has root toml exists:
    - Walks through each entry in the sorted:
      - Builds a temporary path alongside the destination.
      - Returns the crate directory if `cargoHasUniffiDep(crateDir)`.
    - Walks through each entry in the sorted:
      - Builds a temporary path alongside the destination.
      - Returns the crate directory if `cargoHasPackageSection(crateDir)`.
- Returns the app directory when the has root toml exists, otherwise returns nothing (`undefined`).

*Source: [device-native.ts:227–256](../../../../packages/vibestack/src/device-native.ts#L227-L256)*

### `readJsonObject(filePath)`

*Takes `filePath` (text); returns optional map from text to any value.*

- Tries the following:
  - Parses `fs.readFileSync(filePath, "utf8")` as JSON.
  - Returns whether the parsed is an object and the parsed is set and `!Array.isArray(parsed) ? (parsed as Reco…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device-native.ts:258–267](../../../../packages/vibestack/src/device-native.ts#L258-L267)*

### `readCargoLibName(crateDir)`

*Takes `crateDir` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["readCargoLibName"])
    s2["Builds path from crateDir / Cargo.toml"]
    s1 --> s2
    s3{"the cargo toml is not a file?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if the cargo toml is not a file.
- Tries the following:
  - Reads file `cargoToml`.
  - Sets the lib block to `/\[lib\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
  - Sets the lib name to `libBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(libBlock)?.[1] : undefined`.
  - If the lib name exists, delegates to `libName.replaceAll("-", "_")`.
  - Sets the package block to `/\[package\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
  - Sets the package name to `pkgBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(pkgBlock)?.[1] : undefined`.
  - Returns `pkgName ? pkgName.replaceAll("-", "_") : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device-native.ts:269–283](../../../../packages/vibestack/src/device-native.ts#L269-L283)*

### `normalizeHost(raw)`

*Takes `raw` (text); returns text.*

Delegates to `raw.trim().replace(/^\[(.*)\]$/, "$1").toLowerCase()`.

*Source: [device-native.ts:285–287](../../../../packages/vibestack/src/device-native.ts#L285-L287)*

### `isLoopbackHost(host)`

*Takes `host` (text); returns yes/no flag.*

Calls `normalizeHost(host)`, then returns whether the normalized is "localhost" or the normalized is "::1" or `/^127(?:\.\d{1,3}){3}$/.test(normal…`.

*Source: [device-native.ts:289–292](../../../../packages/vibestack/src/device-native.ts#L289-L292)*

### `detectNativeMode(appDir)`

*Takes `appDir` (text); returns `NativeMode`.*

```mermaid
flowchart TD
    s1(["detectNativeMode"])
    s2["Resolves path from appDir"]
    s1 --> s2
    s3{"findCapacitorConfig(resolved) is not undefi…?"}
    s2 --> s3
    s4["Return capacitor"]
    s3 -- "Yes" --> s4
    s5{"findTauriConfig(resolved) is not undefined?"}
    s3 --> s5
    s6["Return tauri"]
    s5 -- "Yes" --> s6
    s7{"findUniffiCrateDir(resolved) is not undefin…?"}
    s5 --> s7
    s8["Return uniffi"]
    s7 -- "Yes" --> s8
    s9(["Return web"])
    s7 --> s9
```

Resolves path from `appDir`, returns "capacitor" if `findCapacitorConfig(resolved)` is not undefined, returns "tauri" if `findTauriConfig(resolved)` is not undefined, and returns "uniffi" when `findUniffiCrateDir(resolved)` is not undefined, otherwise returns "web".

*Source: [device-native.ts:294–300](../../../../packages/vibestack/src/device-native.ts#L294-L300)*

### `isCapacitorPluginDep(name)`

*Takes `name` (text); returns yes/no flag.*

Returns whether the name starts with "@capacitor/" or the name starts with "@capacitor-community/" or `name.starts…`.

*Source: [device-native.ts:302–308](../../../../packages/vibestack/src/device-native.ts#L302-L308)*

### `capacitorDepsHash(appDir)`

*Takes `appDir` (text); returns text.*

```mermaid
flowchart TD
    s1(["capacitorDepsHash"])
    s2["readJsonObject(path.join(path.resolve(appDir)…"]
    s1 --> s2
    s3["Set entries"]
    s2 --> s3
    s4["For each field in [dependencies, devDependenc…"]
    s3 --> s4
    s5["Sorts [...entries.entries()]"]
    s4 --> s5
    s6["crypto.createHash(sha256).update(JSON.stringi…"]
    s5 --> s6
```

- Calls `readJsonObject(path.join(path.resolve(appDir), "package.json"))`.
- Sets the entries to `new Map<string, string>()`.
- Walks through each field in `["dependencies", "devDependencies", "optionalDependencies",…`:
  - Sets the section to `pkg?.[field]`.
  - When `!(typeof section !== "object" || section === null || Array.isArray(section))`:
    - Walks through each entry (`dep` and `version`) in `Object.entries(section as Record<string, unknown>)`:
      - If the dep is a capacitor plugin dep and the version is a string, updates `Stores ``${field}:${dep}`` → `version` in `entries``.
- Sorts `[...entries.entries()]`.
- Delegates to `crypto.createHash("sha256").update(JSON.stringify(canonical)).digest("hex")`.

*Source: [device-native.ts:310–324](../../../../packages/vibestack/src/device-native.ts#L310-L324)*

### `readCachedHash(hashPath)`

*Takes `hashPath` (text); returns optional text.*

- Tries to returns whether `fs.readFileSync(hashPath, "utf8").trim()` or undefined exists; if that fails, returns nothing (`undefined`).

*Source: [device-native.ts:326–332](../../../../packages/vibestack/src/device-native.ts#L326-L332)*

### `planCapacitorDev(opts)`

*Takes `opts` (`CapacitorDevOptions`); returns `NativeDevicePlan`.*

```mermaid
flowchart TD
    s1(["planCapacitorDev"])
    s2["Resolves path from opts.appDir"]
    s1 --> s2
    s3["findCapacitorConfig(appDir)"]
    s2 --> s3
    s4{"the config file is missing?"}
    s3 --> s4
    s5["Fail: NativeDeviceError"]
    s4 -- "Yes" --> s5
    s6["Set runtime platform"]
    s4 --> s6
    s7{"the opts' platform is ios and the runtime p…?"}
    s6 --> s7
    s8["Fail: NativeDeviceError"]
    s7 -- "Yes" --> s8
    s9["Set parsed URL"]
    s7 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11{"the parsed URL's protocol is neither http: …?"}
    s10 --> s11
    s12["Fail: NativeDeviceError"]
    s11 -- "Yes" --> s12
    s13["Set checked hosts"]
    s11 --> s13
    s14["Finds the matching item in checkedHosts ((can…"]
    s13 --> s14
    s15{"the exposed host is present and the opts' a…?"}
    s14 --> s15
    s16["Fail: NativeDeviceError"]
    s15 -- "Yes" --> s16
    s17["Resolves path from opts.cacheDir ?? path.join…"]
    s15 --> s17
    s18["Builds path from cacheDir / EPHEMERAL_CAP_CON…"]
    s17 --> s18
    s19["Set base config"]
    s18 --> s19
    s20["Set existing server"]
    s19 --> s20
    s21["Set ephemeral config"]
    s20 --> s21
    s22["capacitorDepsHash(appDir)"]
    s21 --> s22
    s23["Builds path from cacheDir / CAP_DEPS_HASH_FILE"]
    s22 --> s23
    s24["readCachedHash(depsHashPath)"]
    s23 --> s24
    s25["Set needs sync"]
    s24 --> s25
```

- Resolves path from `opts.appDir`.
- Calls `findCapacitorConfig(appDir)`.
- Throws `NativeDeviceError` if the config file is missing.
- Sets the runtime platform to the opts' runtime platform (falling back to the process' platform).
- Throws `NativeDeviceError` if the opts' platform is "ios" and the runtime platform is not "darwin".
- Sets the parsed URL to nothing (`undefined`).
- Tries to updates the parsed URL to `new URL(opts.serverUrl)`; if that fails, throws `NativeDeviceError`.
- Throws `NativeDeviceError` if the parsed URL's protocol is neither "http:" nor "https:".
- Sets the checked hosts to `[parsedUrl.hostname, ...(opts.host !== undefined ? [opts.host] : [])]`.
- Finds the entry in the checked hosts where the candidate is not a loopback host.
- Throws `NativeDeviceError` if the exposed host is present and the opts' allow exposure is not true.
- Resolves path from `opts.cacheDir ?? path.join(appDir, ".ca…`.
- Builds a temporary path alongside the destination.
- Sets the base config to `(readJsonObject(configFile) ?? {})` when the config file ends with ".json", otherwise an empty object.
- Sets the existing server to whether the base config's server is an object and the base config's server is set and `!Array.isArr…`.
- Sets the ephemeral config to an object containing `server`, `url`, and `cleartext`.
- Calls `capacitorDepsHash(appDir)`.
- Builds a temporary path alongside the destination.
- Calls `readCachedHash(depsHashPath)`.
- Sets the needs sync to whether the previous hash is missing or the previous hash is not the deps hash.
- Sets the cap bin to opts.capBin ?? "cap.
- Sets the step environment to an object containing `VIBESTACK_CAP_DEV_URL` and `VIBESTACK_CAP_DEV_CONFIG`.
- Sets the sync or copy step to `{ label: needsSync ? `capacitor sync (${opts.platform})` : `capacitor copy (${opts.…`.
- Sets the run arguments to `["run", opts.platform, "--no-sync", ...(opts.target ? ["--target", opts.target] : […`.
- Sets the run step to an object containing `label`, `command`, `args`, and `cwd`.
- Returns an object containing `mode`, `platform`, `appDir`, and `steps`.

*Source: [device-native.ts:334–425](../../../../packages/vibestack/src/device-native.ts#L334-L425)*

### `requireTauriContext(rawAppDir, rawPlatform, rawRuntimePlatform, iosMessage)`

*Takes `rawAppDir` (text), `rawPlatform` (optional `NativePlatform`), `rawRuntimePlatform` (optional `NodeJS.Platform`), and `iosMessage` (text); returns `{ appDir: string; platform: NativePlatform; }`.*

- Resolves path from `rawAppDir`.
- Throws `NativeDeviceError` if `findTauriConfig(appDir)` is undefined.
- Sets the platform to rawPlatform ?? "desktop.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if the platform is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Returns `appDir` and `platform`.

*Source: [device-native.ts:427–442](../../../../packages/vibestack/src/device-native.ts#L427-L442)*

### `requireUniffiContext(rawAppDir, rawCrateDir, platform, rawRuntimePlatform, rawLibraryName, iosMessage)`

*Takes `rawAppDir` (text), `rawCrateDir` (optional text), `platform` ("ios" or "android"), `rawRuntimePlatform` (optional `NodeJS.Platform`), `rawLibraryName` (optional text), and `iosMessage` (text); returns `{ appDir: string; detectedCrateDir: string; libName: string; }`.*

- Resolves path from `rawAppDir`.
- Sets the detected crate directory to `path.resolve(appDir, rawCrateDir)` when the raw crate directory exists, otherwise `findUniffiCrateDir(appDir)`.
- Throws `NativeDeviceError` if the detected crate directory is missing.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if the platform is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Sets the lib name to rawLibraryName ?? readCargoLibName(detectedCrateDir) ?? "core.
- Returns `appDir`, `detectedCrateDir`, and `libName`.

*Source: [device-native.ts:444–465](../../../../packages/vibestack/src/device-native.ts#L444-L465)*

### `uniffiAndroidDirs(appDir)`

*Takes `appDir` (text); returns `{ androidDir: string; jniLibsDir: string; kotlinOutDir: string; }`.*

Builds a temporary path alongside the destination, then returns `{ androidDir, jniLibsDir: path.join(androidDir, "app", "src", "main", "jniLibs"), kotlinO…`.

*Source: [device-native.ts:467–474](../../../../packages/vibestack/src/device-native.ts#L467-L474)*

### `uniffiBindgenStep(label, cargoBin, detectedCrateDir, libraryPath, language, outDir)`

*Takes `label` (text), `cargoBin` (text), `detectedCrateDir` (text), `libraryPath` (text), `language` ("swift" or "kotlin"), and `outDir` (text); returns `NativeCommandStep`.*

Returns an object containing `label` and `args`.

*Source: [device-native.ts:476–491](../../../../packages/vibestack/src/device-native.ts#L476-L491)*

### `planTauriDev(opts)`

*Takes `opts` (`TauriDevOptions`); returns `NativeDevicePlan`.*

```mermaid
flowchart TD
    s1(["planTauriDev"])
    s2["requireTauriContext( opts.appDir, opts.platfo…"]
    s1 --> s2
    s3["Set cargo bin"]
    s2 --> s3
    s4["Set adb bin"]
    s3 --> s4
    s5["Set steps"]
    s4 --> s5
    s6{"the platform is desktop?"}
    s5 --> s6
    s7["Appends { label: tauri dev (desktop), comma…"]
    s6 -- "Yes" --> s7
    s8(["Return { mode: tauri, platform, appDir, st…"])
    s6 --> s8
```

- Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios req…`.
- Sets the cargo bin to opts.cargoBin ?? "cargo.
- Sets the adb bin to opts.adbBin ?? "adb.
- Sets the steps to an empty list.
- When the platform is "desktop":
  - Appends an object containing `label`, `command`, and `args` to the steps.
- Otherwise:
  - When the platform is "ios":
    - Appends an object containing `label`, `command`, and `args` to the steps.
  - Otherwise:
    - Walks through each port in `opts.ports ?? []`:
      - Appends an object containing `label` and `command` to the steps.
    - Appends an object containing `label`, `command`, and `args` to the steps.
- Returns `{ mode: "tauri", platform, appDir, steps, }`.

*Source: [device-native.ts:493–551](../../../../packages/vibestack/src/device-native.ts#L493-L551)*

### `planUniffiDev(opts)`

*Takes `opts` (`UniffiDevOptions`); returns `NativeDevicePlan`.*

- Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …`.
- Sets the cargo bin to opts.cargoBin ?? "cargo.
- Sets the adb bin to opts.adbBin ?? "adb.
- Sets the feature arguments to `["--features", "uniffi"]` when `cargoHasUniffiFeature(detectedCrateDir)`, otherwise an empty list.
- Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)`.
- Sets the steps to an empty list.
- When the opts' platform is "ios":
  - Sets the scheme to opts.scheme ?? "App.
  - Sets the bundle ID to opts.bundleId ?? "dev.vibestack.app.
  - Sets the simulator to opts.target ?? "booted.
  - Builds a temporary path alongside the destination.
  - Sets the destination to "platform=iOS Simulator,name=iPhone 16" when the simulator is "booted", otherwise ``platform=iOS Si…`.
  - Appends an object containing `label`, `command`, and `args` to the steps.
- Otherwise:
  - Calls `uniffiAndroidDirs(appDir)`.
  - Sets the activity to opts.androidActivity ?? "dev.vibestack.app/.MainActivity.
  - Appends an object containing `label` and `command` to the steps.
- Returns an object containing `mode`, `platform`, and `appDir`.

*Source: [device-native.ts:553–671](../../../../packages/vibestack/src/device-native.ts#L553-L671)*

### `planCapacitorRelease(opts)`

*Takes `opts` (`CapacitorReleaseOptions`); returns `NativeDevicePlan`.*

- Resolves path from `opts.appDir`.
- Throws `NativeDeviceError` if `findCapacitorConfig(appDir)` is undefined.
- Sets the runtime platform to the opts' runtime platform (falling back to the process' platform).
- Throws `NativeDeviceError` if the opts' platform is "ios" and the runtime platform is not "darwin".
- Sets the cap bin to opts.capBin ?? "cap.
- Sets the sync arguments to `["sync", opts.platform]` when `opts.platform`, otherwise `["sync"]`.
- Returns an object containing `mode`, `platform`, `appDir`, and `label`.

*Source: [device-native.ts:680–709](../../../../packages/vibestack/src/device-native.ts#L680-L709)*

### `planTauriRelease(opts)`

*Takes `opts` (`TauriReleaseOptions`); returns `NativeDevicePlan`.*

Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios rel…`, sets the cargo bin to opts.cargoBin ?? "cargo, sets the arguments to `["tauri", "build"]` when the platform is "desktop", otherwise whether the platform is `"ios" ? ["tauri", "ios",…`, and returns an object containing `mode`, `platform`, `steps`, and `label`.

*Source: [device-native.ts:718–743](../../../../packages/vibestack/src/device-native.ts#L718-L743)*

### `planUniffiRelease(opts)`

*Takes `opts` (`UniffiReleaseOptions`); returns `NativeDevicePlan`.*

- Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …`.
- Sets the cargo bin to opts.cargoBin ?? "cargo.
- Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)`.
- Sets the steps to an empty list.
- When the opts' platform is "ios":
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Builds a temporary path alongside the destination.
  - Appends an object containing `label` and `command` to the steps.
- Otherwise:
  - Calls `uniffiAndroidDirs(appDir)`.
  - Appends an object containing `label` and `command` to the steps.
- Returns an object containing `mode`, `platform`, and `appDir`.

*Source: [device-native.ts:754–825](../../../../packages/vibestack/src/device-native.ts#L754-L825)*

### `execNativeStep(step)`

*Takes `step` (`NativeCommandStep`); asynchronously returns `Omit<NativeStepResult, "step">`.*

Returns `new Promise((resolve) => { execFile( step.command, step.args, { cwd: step.cwd, env: step.…`.

*Source: [device-native.ts:827–854](../../../../packages/vibestack/src/device-native.ts#L827-L854)*

### `removeFileQuietly(filePath)`

*Takes `filePath` (text); returns yes/no flag.*

- Tries the following:
  - Returns false if `!fs.existsSync(filePath)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [device-native.ts:856–864](../../../../packages/vibestack/src/device-native.ts#L856-L864)*

### `runNativeDevice(opts)`

*Takes `opts` (`NativeRunOptions`); asynchronously returns `NativeRunResult`.*

```mermaid
flowchart TD
    s1(["runNativeDevice"])
    s2["Set mode"]
    s1 --> s2
    s3{"the mode is web?"}
    s2 --> s3
    s4["Fail: NativeDeviceError"]
    s3 -- "Yes" --> s4
    s5["Set plan"]
    s3 --> s5
    s6{"the mode is capacitor?"}
    s5 --> s6
    s7["Handle branch"]
    s6 -- "Yes" --> s7
    s8["Set execute"]
    s6 --> s8
    s9["Set ephemeral path"]
    s8 --> s9
    s10["Set cleaned ephemeral config"]
    s9 --> s10
    s11["Set cleanupEphemeral()"]
    s10 --> s11
    s12["Set onSignal()"]
    s11 --> s12
    s13{"the ephemeral path is present and the plan'…?"}
    s12 --> s13
    s14["Creates directory path.dirname(ephemeralPat…"]
    s13 -- "Yes" --> s14
    s15["Set results"]
    s13 --> s15
    s16["Guaranteed cleanup block"]
    s15 --> s16
    s17(["Return { mode: plan.mode, platform: plan.p…"])
    s16 --> s17
```

- Sets the mode to the opts' mode (falling back to `detectNativeMode(opts.appDir)`).
- Throws `NativeDeviceError` if the mode is "web".
- Sets the plan to nothing (`undefined`).
- When the mode is "capacitor":
  - Throws `NativeDeviceError` if the opts' platform is neither "ios" nor "android".
  - Throws `NativeDeviceError` if the opts' server URL is missing.
  - Updates the plan to `planCapacitorDev({ appDir: opts.appDir, platform: opts.plat…`.
- Otherwise:
  - When the mode is "tauri":
    - Updates the plan to `planTauriDev({ appDir: opts.appDir, platform: opts.platform…`.
  - Otherwise:
    - Throws `NativeDeviceError` if the opts' platform is neither "ios" nor "android".
    - Updates the plan to `planUniffiDev({ appDir: opts.appDir, platform: opts.platfor…`.
- Sets the execute to the opts' executor (falling back to the exec native step).
- Sets the ephemeral path to the plan's ephemeral config path.
- Sets the cleaned ephemeral config to false.
- Helper **`cleanupEphemeral()`** — If the ephemeral path is set and `removeFileQuietly(ephemeralPath)`, updates the cleaned ephemeral config to true.
- Helper **`onSignal()`** — Calls `cleanupEphemeral()`.
- When the ephemeral path is present and the plan's ephemeral config is present:
  - Creates directory `path.dirname(ephemeralPath)`.
  - Writes file `ephemeralPath`.
  - Walks through each signal in the cleanup signals (`CLEANUP_SIGNALS`):
    - Calls `process.once(signal, onSignal)`.
- Sets the results to an empty list.
- Runs with guaranteed cleanup:
  - Walks through each step in the plan's steps:
    - Awaits `execute(step)`.
    - Sets the step result to `{ step, ...outcome }`.
    - Appends the step result to the results.
    - Throws `NativeDeviceError` if the outcome's ok is missing.
  - When the plan's deps hash is present and the plan's deps hash path is present:
    - Creates directory `path.dirname(plan.depsHashPath)`.
    - Writes file `plan.depsHashPath`.
  Always afterwards:
    - Walks through each signal in the cleanup signals (`CLEANUP_SIGNALS`):
      - Calls `process.off(signal, onSignal)`.
    - Calls `cleanupEphemeral()`.
- Returns an object containing `mode`, `platform`, `plan`, and `cleanedEphemeralConfig`.

*Source: [device-native.ts:866–971](../../../../packages/vibestack/src/device-native.ts#L866-L971)*
