# device-native.ts

*Source: [packages/vibestack/src/device-native.ts](../../../../packages/vibestack/src/device-native.ts) · TypeScript · rev `b49cc6722bea`*

## Types & Contracts

- **`NativeMode`** *(type)* — "capacitor" | "tauri" | "uniffi" | "web" · [device-native.ts:9](../../../../packages/vibestack/src/device-native.ts#L9)
- **`NativePlatform`** *(type)* — "ios" | "android" | "desktop" · [device-native.ts:10](../../../../packages/vibestack/src/device-native.ts#L10)
- **`NativeDeviceErrorCode`** *(type)* — "NO_CONFIG" | "UNSUPPORTED_OS" | "EXPOSURE_REFUSED" | "UNSUPPORTED_MODE" | "COMMAND_FAILED" | "INVALID_OPTION" · [device-native.ts:11–17](../../../../packages/vibestack/src/device-native.ts#L11-L17)
- **`NativeDeviceError`** *(class)* — extends Error · [device-native.ts:19–27](../../../../packages/vibestack/src/device-native.ts#L19-L27)
- **`NativeCommandStep`** *(interface)* — readonly `label: string`, readonly `command: string`, readonly `args: readonly string[]`, readonly `cwd: string`, readonly `env?: Readonly<Record<string, string>>`, readonly `shell: false` · [device-native.ts:29–36](../../../../packages/vibestack/src/device-native.ts#L29-L36)
- **`NativeDevicePlan`** *(interface)* — readonly `mode: Exclude<NativeMode, "web">`, readonly `platform: NativePlatform`, readonly `appDir: string`, readonly `serverUrl?: string`, readonly `steps: readonly NativeCommandStep[]`, readonly `ephemeralConfigPath?: string`, readonly `ephemeralConfig?: Readonly<Record<string, unknown>>`, readonly `depsHash?: string`, readonly `depsHashPath?: string`, readonly `warning?: string` · [device-native.ts:38–49](../../../../packages/vibestack/src/device-native.ts#L38-L49)
- **`CapacitorDevOptions`** *(interface)* — readonly `appDir: string`, readonly `platform: "ios" | "android"`, readonly `serverUrl: string`, readonly `host?: string`, readonly `target?: string`, readonly `allowExposure?: boolean`, readonly `cacheDir?: string`, readonly `capBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:51–61](../../../../packages/vibestack/src/device-native.ts#L51-L61)
- **`TauriDevOptions`** *(interface)* — readonly `appDir: string`, readonly `platform?: NativePlatform`, readonly `target?: string`, readonly `ports?: readonly number[]`, readonly `adbBin?: string`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:63–71](../../../../packages/vibestack/src/device-native.ts#L63-L71)
- **`UniffiDevOptions`** *(interface)* — readonly `appDir: string`, readonly `platform: "ios" | "android"`, readonly `target?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `androidActivity?: string`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `cargoBin?: string`, readonly `adbBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:73–85](../../../../packages/vibestack/src/device-native.ts#L73-L85)
- **`NativeStepResult`** *(interface)* — readonly `step: NativeCommandStep`, readonly `ok: boolean`, readonly `exitCode: number`, readonly `stdout: string`, readonly `stderr: string` · [device-native.ts:87–93](../../../../packages/vibestack/src/device-native.ts#L87-L93)
- **`NativeCommandExecutor`** *(type)* — ( step: NativeCommandStep, ) => Promise<Omit<NativeStepResult, "step">> · [device-native.ts:95–97](../../../../packages/vibestack/src/device-native.ts#L95-L97)
- **`NativeRunOptions`** *(interface)* — readonly `appDir: string`, readonly `mode?: NativeMode`, readonly `platform?: NativePlatform`, readonly `serverUrl?: string`, readonly `host?: string`, readonly `target?: string`, readonly `ports?: readonly number[]`, readonly `allowExposure?: boolean`, readonly `cacheDir?: string`, readonly `capBin?: string`, readonly `cargoBin?: string`, readonly `adbBin?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `androidActivity?: string`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `runtimePlatform?: NodeJS.Platform`, readonly `executor?: NativeCommandExecutor` · [device-native.ts:99–119](../../../../packages/vibestack/src/device-native.ts#L99-L119)
- **`NativeRunResult`** *(interface)* — readonly `mode: Exclude<NativeMode, "web">`, readonly `platform: NativePlatform`, readonly `plan: NativeDevicePlan`, readonly `results: readonly NativeStepResult[]`, readonly `cleanedEphemeralConfig: boolean` · [device-native.ts:121–127](../../../../packages/vibestack/src/device-native.ts#L121-L127)
- **`CapacitorReleaseOptions`** *(interface)* — readonly `appDir: string`, readonly `platform?: "ios" | "android"`, readonly `capBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:673–678](../../../../packages/vibestack/src/device-native.ts#L673-L678)
- **`TauriReleaseOptions`** *(interface)* — readonly `appDir: string`, readonly `platform?: NativePlatform`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:711–716](../../../../packages/vibestack/src/device-native.ts#L711-L716)
- **`UniffiReleaseOptions`** *(interface)* — readonly `appDir: string`, readonly `platform: "ios" | "android"`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` · [device-native.ts:745–752](../../../../packages/vibestack/src/device-native.ts#L745-L752)

## Behavior

### `EXPOSURE`

What serving the app on this computer's networks lets others do.

*Returns `"Anyone on this network can open this server and read the project's files through it while it runs."`.*

Sets `EXPOSURE` to `"Anyone on this network can open this server and read the project's files through i…`.

*Source: [device-native.ts:7](../../../../packages/vibestack/src/device-native.ts#L7)*

### `isFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Tries to returns the result of `fs.statSync(filePath).isFile()`; if that fails, returns `false`.

*Source: [device-native.ts:142–148](../../../../packages/vibestack/src/device-native.ts#L142-L148)*

### `isDir(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

- Tries to returns the result of `fs.statSync(dirPath).isDirectory()`; if that fails, returns `false`.

*Source: [device-native.ts:150–156](../../../../packages/vibestack/src/device-native.ts#L150-L156)*

### `findCapacitorConfig(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- **For each `name` in `CAPACITOR_CONFIG_FILES`:**
  - Calls `path.join(appDir, name)` (as `candidate`).
  - Returns `candidate` if `isFile(candidate)`.
- Returns `undefined`.

*Source: [device-native.ts:158–164](../../../../packages/vibestack/src/device-native.ts#L158-L164)*

### `findTauriConfig(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- **For each `rel` in `[path.join("src-tauri", "tauri.conf.json"), "tauri.conf.jso…`:**
  - Calls `path.join(appDir, rel)` (as `candidate`).
  - Returns `candidate` if `isFile(candidate)`.
- Returns `undefined`.

*Source: [device-native.ts:166–172](../../../../packages/vibestack/src/device-native.ts#L166-L172)*

### `hasUdlInSrc(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Calls `path.join(dir, "src")` (as `srcDir`).
- Returns `false` if `!isDir(srcDir)`.
- Tries to returns the result of `fs.readdirSync(srcDir).some((entry) => entry.endsWith(".udl") && isFile(path.join(srcDi…`; if that fails, returns `false`.

*Source: [device-native.ts:174–182](../../../../packages/vibestack/src/device-native.ts#L174-L182)*

### `readCargoTomlText(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- Calls `path.join(dir, "Cargo.toml")` (as `cargoToml`).
- Returns `undefined` if `!isFile(cargoToml)`.
- Tries to returns the result of `fs.readFileSync(cargoToml, "utf8")`; if that fails, returns `undefined`.

*Source: [device-native.ts:184–192](../../../../packages/vibestack/src/device-native.ts#L184-L192)*

### `cargoHasPackageSection(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)` (as `text`), then returns the result of `Boolean(text && /^\s*\[package\]/m.test(text))`.

*Source: [device-native.ts:194–197](../../../../packages/vibestack/src/device-native.ts#L194-L197)*

### `cargoHasUniffiDep(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)` (as `text`), then returns the result of `Boolean(text && /^\s*uniffi\s*=/m.test(text))`.

*Source: [device-native.ts:199–202](../../../../packages/vibestack/src/device-native.ts#L199-L202)*

### `cargoHasUniffiFeature(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)` (as `text`), returns `false` if `text` is missing or false, sets `featuresBlock` to `/\[features\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`, and returns the result of `Boolean(featuresBlock && /^\s*uniffi\s*=/m.test(featuresBlock))`.

*Source: [device-native.ts:204–209](../../../../packages/vibestack/src/device-native.ts#L204-L209)*

### `resolveUniffiTargetBase(crateDir, appDir)`

*Takes `crateDir` (`string`) and `appDir` (`string`); returns `string`.*

- Calls `process.env.CARGO_TARGET_DIR?.trim()` (as `envTarget`).
- Returns `path.isAbsolute(envTarget) ? envTarget : (path.relative(crateDir, path.resolve(crateDir, …` if `envTarget`.
- **If** `crateDir` is not `appDir`:
  - Calls `readCargoTomlText(appDir)` (as `rootToml`).
  - Returns `path.relative(crateDir, path.join(appDir, "target")) || "target"` if `rootToml` and `/^\s*\[workspace\]/m.test(rootToml)`.
- Returns `"target"`.

*Source: [device-native.ts:211–225](../../../../packages/vibestack/src/device-native.ts#L211-L225)*

### `findUniffiCrateDir(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Calls `isFile(path.join(appDir, "uniffi.toml"))` (as `hasRootToml`).
- Returns `appDir` if `hasUdlInSrc(appDir)` or `hasRootToml` and `cargoHasPackageSection(appDir)`.
- Calls `path.join(appDir, "crates")` (as `cratesDir`).
- **If** `isDir(cratesDir)`:
  - Sets `entries` to `undefined`.
  - Tries to updates `entries = fs.readdirSync(cratesDir, { withFileTypes: true })`; if that fails, updates `entries = []`.
  - Calls `entries.filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.na…` (as `sorted`).
  - **For each `entry` in `sorted`:**
    - Calls `path.join(cratesDir, entry.name)` (as `crateDir`).
    - Returns `crateDir` if `isFile(path.join(crateDir, "uniffi.toml"))` or `hasUdlInSrc(crateDir)`.
  - **If** `hasRootToml`:
    - **For each `entry` in `sorted`:**
      - Calls `path.join(cratesDir, entry.name)` (as `crateDir`).
      - Returns `crateDir` if `cargoHasUniffiDep(crateDir)`.
    - **For each `entry` in `sorted`:**
      - Calls `path.join(cratesDir, entry.name)` (as `crateDir`).
      - Returns `crateDir` if `cargoHasPackageSection(crateDir)`.
- Returns `appDir` if `hasRootToml`.
- Returns `undefined`.

*Source: [device-native.ts:227–256](../../../../packages/vibestack/src/device-native.ts#L227-L256)*

### `readJsonObject(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))` (as `parsed`).
  - Returns `typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? (parsed as Reco…`.
  **On failure:**
    - Returns `undefined`.

*Source: [device-native.ts:258–267](../../../../packages/vibestack/src/device-native.ts#L258-L267)*

### `readCargoLibName(crateDir)`

*Takes `crateDir` (`string`); returns `string | undefined`.*

- Calls `path.join(crateDir, "Cargo.toml")` (as `cargoToml`).
- Returns `undefined` if `!isFile(cargoToml)`.
- **Tries the following:**
  - Calls `fs.readFileSync(cargoToml, "utf8")` (as `text`).
  - Sets `libBlock` to `/\[lib\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
  - Sets `libName` to `libBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(libBlock)?.[1] : undefined`.
  - If `libName`, returns the result of `libName.replaceAll("-", "_")`.
  - Sets `pkgBlock` to `/\[package\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
  - Sets `pkgName` to `pkgBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(pkgBlock)?.[1] : undefined`.
  - Returns `pkgName ? pkgName.replaceAll("-", "_") : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [device-native.ts:269–283](../../../../packages/vibestack/src/device-native.ts#L269-L283)*

### `normalizeHost(raw)`

*Takes `raw` (`string`); returns `string`.*

Returns the result of `raw.trim().replace(/^\[(.*)\]$/, "$1").toLowerCase()`.

*Source: [device-native.ts:285–287](../../../../packages/vibestack/src/device-native.ts#L285-L287)*

### `isLoopbackHost(host)`

*Takes `host` (`string`); returns `boolean`.*

Calls `normalizeHost(host)` (as `normalized`), then returns `normalized === "localhost" || normalized === "::1" || /^127(?:\.\d{1,3}){3}$/.test(normal…`.

*Source: [device-native.ts:289–292](../../../../packages/vibestack/src/device-native.ts#L289-L292)*

### `detectNativeMode(appDir)`

*Takes `appDir` (`string`); returns `NativeMode`.*

- Calls `path.resolve(appDir)` (as `resolved`).
- Returns `"capacitor"` if `findCapacitorConfig(resolved)` is not `undefined`.
- Returns `"tauri"` if `findTauriConfig(resolved)` is not `undefined`.
- Returns `"uniffi"` if `findUniffiCrateDir(resolved)` is not `undefined`.
- Returns `"web"`.

*Source: [device-native.ts:294–300](../../../../packages/vibestack/src/device-native.ts#L294-L300)*

### `isCapacitorPluginDep(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `name.startsWith("@capacitor/") || name.startsWith("@capacitor-community/") || name.starts…`.

*Source: [device-native.ts:302–308](../../../../packages/vibestack/src/device-native.ts#L302-L308)*

### `capacitorDepsHash(appDir)`

*Takes `appDir` (`string`); returns `string`.*

- Calls `readJsonObject(path.join(path.resolve(appDir), "package.json"))` (as `pkg`).
- Sets `entries` to `new Map<string, string>()`.
- **For each `field` in `["dependencies", "devDependencies", "optionalDependencies",…`:**
  - Sets `section` to `pkg?.[field]`.
  - If `section` is not an object or `section` is null or `Array.isArray(section)`, skips to the next iteration.
  - **For each `[dep, version]` in `Object.entries(section as Record<string, unknown>)`:**
    - If `isCapacitorPluginDep(dep)` and `version` is a string, updates `Stores ``${field}:${dep}`` → `version` in `entries``.
- Calls `[...entries.entries()].sort(([a], [b]) => a.localeCompare(b))` (as `canonical`).
- Returns the result of `crypto.createHash("sha256").update(JSON.stringify(canonical)).digest("hex")`.

*Source: [device-native.ts:310–324](../../../../packages/vibestack/src/device-native.ts#L310-L324)*

### `readCachedHash(hashPath)`

*Takes `hashPath` (`string`); returns `string | undefined`.*

- Tries to returns `fs.readFileSync(hashPath, "utf8").trim() || undefined`; if that fails, returns `undefined`.

*Source: [device-native.ts:326–332](../../../../packages/vibestack/src/device-native.ts#L326-L332)*

### `planCapacitorDev(opts)`

*Takes `opts` (`CapacitorDevOptions`); returns `NativeDevicePlan`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Calls `findCapacitorConfig(appDir)` (as `configFile`).
- Throws `NativeDeviceError` if `configFile` is missing.
- Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if `opts.platform` is "ios" and `runtimePlatform` is not "darwin".
- Sets `parsedUrl` to `undefined`.
- Tries to updates `parsedUrl = new URL(opts.serverUrl)`; if that fails, throws `NativeDeviceError`.
- Throws `NativeDeviceError` if `parsedUrl.protocol` is not "http:" and `parsedUrl.protocol` is not "https:".
- Sets `checkedHosts` to `[parsedUrl.hostname, ...(opts.host !== undefined ? [opts.host] : [])]`.
- Finds the matching item in `checkedHosts` ((candidate) => !isLoopbackHost(candidate)) (as `exposedHost`).
- Throws `NativeDeviceError` if `exposedHost` is present and `opts.allowExposure` is not `true`.
- Calls `path.resolve(opts.cacheDir ?? path.join(appDir, ".cache"))` (as `cacheDir`).
- Calls `path.join(cacheDir, EPHEMERAL_CAP_CONFIG)` (as `ephemeralConfigPath`).
- Sets `baseConfig` to `(readJsonObject(configFile) ?? {})` when `configFile` ends with `".json"`, otherwise `{}`.
- Sets `existingServer` to `typeof baseConfig.server === "object" && baseConfig.server !== null && !Array.isArr…`.
- Sets `ephemeralConfig` to `{ ...baseConfig, server: { ...existingServer, url: opts.serverUrl, cleartext: true,…`.
- Calls `capacitorDepsHash(appDir)` (as `depsHash`).
- Calls `path.join(cacheDir, CAP_DEPS_HASH_FILE)` (as `depsHashPath`).
- Calls `readCachedHash(depsHashPath)` (as `previousHash`).
- Sets `needsSync` to `previousHash === undefined || previousHash !== depsHash`.
- Sets `capBin` to `opts.capBin ?? "cap"`.
- Sets `stepEnv` to `{ VIBESTACK_CAP_DEV_URL: opts.serverUrl, VIBESTACK_CAP_DEV_CONFIG: ephemeralConfigP…`.
- Sets `syncOrCopyStep` to `{ label: needsSync ? `capacitor sync (${opts.platform})` : `capacitor copy (${opts.…`.
- Sets `runArgs` to `["run", opts.platform, "--no-sync", ...(opts.target ? ["--target", opts.target] : […`.
- Sets `runStep` to `{ label: `capacitor run (${opts.platform})`, command: capBin, args: runArgs, cwd: a…`.
- Returns `{ mode: "capacitor", platform: opts.platform, appDir, serverUrl: opts.serverUrl, steps: […`.

*Source: [device-native.ts:334–425](../../../../packages/vibestack/src/device-native.ts#L334-L425)*

### `requireTauriContext(rawAppDir, rawPlatform, rawRuntimePlatform, iosMessage)`

*Takes `rawAppDir` (`string`), `rawPlatform` (`NativePlatform | undefined`), `rawRuntimePlatform` (`NodeJS.Platform | undefined`), and `iosMessage` (`string`); returns `{ appDir: string; platform: NativePlatform; }`.*

- Calls `path.resolve(rawAppDir)` (as `appDir`).
- Throws `NativeDeviceError` if `findTauriConfig(appDir)` is `undefined`.
- Sets `platform` to `rawPlatform ?? "desktop"`.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if `platform` is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Returns `{ appDir, platform }`.

*Source: [device-native.ts:427–442](../../../../packages/vibestack/src/device-native.ts#L427-L442)*

### `requireUniffiContext(rawAppDir, rawCrateDir, platform, rawRuntimePlatform, rawLibraryName, iosMessage)`

*Takes `rawAppDir` (`string`), `rawCrateDir` (`string | undefined`), `platform` (`"ios" | "android"`), `rawRuntimePlatform` (`NodeJS.Platform | undefined`), `rawLibraryName` (`string | undefined`), and `iosMessage` (`string`); returns `{ appDir: string; detectedCrateDir: string; libName: string; }`.*

- Calls `path.resolve(rawAppDir)` (as `appDir`).
- Sets `detectedCrateDir` to `path.resolve(appDir, rawCrateDir)` when `rawCrateDir`, otherwise `findUniffiCrateDir(appDir)`.
- Throws `NativeDeviceError` if `detectedCrateDir` is missing.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if `platform` is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Sets `libName` to `rawLibraryName ?? readCargoLibName(detectedCrateDir) ?? "core"`.
- Returns `{ appDir, detectedCrateDir, libName }`.

*Source: [device-native.ts:444–465](../../../../packages/vibestack/src/device-native.ts#L444-L465)*

### `uniffiAndroidDirs(appDir)`

*Takes `appDir` (`string`); returns `{ androidDir: string; jniLibsDir: string; kotlinOutDir: string; }`.*

Calls `path.join(appDir, "android")` (as `androidDir`), then returns `{ androidDir, jniLibsDir: path.join(androidDir, "app", "src", "main", "jniLibs"), kotlinO…`.

*Source: [device-native.ts:467–474](../../../../packages/vibestack/src/device-native.ts#L467-L474)*

### `uniffiBindgenStep(label, cargoBin, detectedCrateDir, libraryPath, language, outDir)`

*Takes `label` (`string`), `cargoBin` (`string`), `detectedCrateDir` (`string`), `libraryPath` (`string`), `language` (`"swift" | "kotlin"`), and `outDir` (`string`); returns `NativeCommandStep`.*

Returns `{ label, command: cargoBin, args: ["run", "--bin", "uniffi-bindgen", "--", "generate", "-…`.

*Source: [device-native.ts:476–491](../../../../packages/vibestack/src/device-native.ts#L476-L491)*

### `planTauriDev(opts)`

*Takes `opts` (`TauriDevOptions`); returns `NativeDevicePlan`.*

- Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios req…` (as `{ appDir, platform }`).
- Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
- Sets `adbBin` to `opts.adbBin ?? "adb"`.
- Sets `steps` to `[]`.
- **If** `platform` is "desktop":
  - Appends `{ label: "tauri dev (desktop)", command: cargoBin, args: ["…` to `steps`.
- **Otherwise:**
  - **If** `platform` is "ios":
    - Appends `{ label: "tauri ios dev", command: cargoBin, args: ["tauri"…` to `steps`.
  - **Otherwise:**
    - **For each `port` in `opts.ports ?? []`:**
      - Appends `{ label: `adb reverse tcp:${String(port)}`, command: adbBin…` to `steps`.
    - Appends `{ label: "tauri android dev", command: cargoBin, args: ["ta…` to `steps`.
- Returns `{ mode: "tauri", platform, appDir, steps, }`.

*Source: [device-native.ts:493–551](../../../../packages/vibestack/src/device-native.ts#L493-L551)*

### `planUniffiDev(opts)`

*Takes `opts` (`UniffiDevOptions`); returns `NativeDevicePlan`.*

- Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …` (as `{ appDir, detectedCrateDir, libName }`).
- Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
- Sets `adbBin` to `opts.adbBin ?? "adb"`.
- Sets `featureArgs` to `["--features", "uniffi"]` when `cargoHasUniffiFeature(detectedCrateDir)`, otherwise `[]`.
- Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)` (as `targetBase`).
- Sets `steps` to `[]`.
- **If** `opts.platform` is "ios":
  - Sets `scheme` to `opts.scheme ?? "App"`.
  - Sets `bundleId` to `opts.bundleId ?? "dev.vibestack.app"`.
  - Sets `simulator` to `opts.target ?? "booted"`.
  - Calls `path.join(".cache", "ios-build")` (as `derivedData`).
  - Sets `destination` to `"platform=iOS Simulator,name=iPhone 16"` when `simulator` is "booted", otherwise ``platform=iOS Si…`.
  - Appends `{ label: "cargo build (ios-sim)", command: cargoBin, args: …` to `steps`.
- **Otherwise:**
  - Calls `uniffiAndroidDirs(appDir)` (as `{ androidDir, jniLibsDir, kotlinOutDir }`).
  - Sets `activity` to `opts.androidActivity ?? "dev.vibestack.app/.MainActivity"`.
  - Appends `{ label: "cargo ndk build (android)", command: cargoBin, ar…` to `steps`.
- Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

*Source: [device-native.ts:553–671](../../../../packages/vibestack/src/device-native.ts#L553-L671)*

### `planCapacitorRelease(opts)`

*Takes `opts` (`CapacitorReleaseOptions`); returns `NativeDevicePlan`.*

- Calls `path.resolve(opts.appDir)` (as `appDir`).
- Throws `NativeDeviceError` if `findCapacitorConfig(appDir)` is `undefined`.
- Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if `opts.platform` is "ios" and `runtimePlatform` is not "darwin".
- Sets `capBin` to `opts.capBin ?? "cap"`.
- Sets `syncArgs` to `["sync", opts.platform]` when `opts.platform`, otherwise `["sync"]`.
- Returns `{ mode: "capacitor", platform: opts.platform ?? "desktop", appDir, steps: [ { label: opts…`.

*Source: [device-native.ts:680–709](../../../../packages/vibestack/src/device-native.ts#L680-L709)*

### `planTauriRelease(opts)`

*Takes `opts` (`TauriReleaseOptions`); returns `NativeDevicePlan`.*

Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios rel…` (as `{ appDir, platform }`), sets `cargoBin` to `opts.cargoBin ?? "cargo"`, sets `args` to `["tauri", "build"]` when `platform` is "desktop", otherwise `platform === "ios" ? ["tauri", "ios",…`, and returns `{ mode: "tauri", platform, appDir, steps: [ { label: `tauri ${platform === "desktop" ? "b…`.

*Source: [device-native.ts:718–743](../../../../packages/vibestack/src/device-native.ts#L718-L743)*

### `planUniffiRelease(opts)`

*Takes `opts` (`UniffiReleaseOptions`); returns `NativeDevicePlan`.*

- Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …` (as `{ appDir, detectedCrateDir, libName }`).
- Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
- Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)` (as `targetBase`).
- Sets `steps` to `[]`.
- **If** `opts.platform` is "ios":
  - Calls `path.join(targetBase, "aarch64-apple-ios", "release", `lib${libName}.a`)` (as `deviceLib`).
  - Calls `path.join(targetBase, "aarch64-apple-ios-sim", "release", `lib${libName}.a`)` (as `simLib`).
  - Calls `path.join(appDir, "ios", "Generated")` (as `headersDir`).
  - Appends `{ label: "cargo build --release (ios)", command: cargoBin, …` to `steps`.
- **Otherwise:**
  - Calls `uniffiAndroidDirs(appDir)` (as `{ androidDir, jniLibsDir, kotlinOutDir }`).
  - Appends `{ label: "cargo ndk build --release (android)", command: ca…` to `steps`.
- Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

*Source: [device-native.ts:754–825](../../../../packages/vibestack/src/device-native.ts#L754-L825)*

### `execNativeStep(step)`

*Takes `step` (`NativeCommandStep`); returns `Promise<Omit<NativeStepResult, "step">>`.*

Returns `new Promise((resolve) => { execFile( step.command, step.args, { cwd: step.cwd, env: step.…`.

*Source: [device-native.ts:827–854](../../../../packages/vibestack/src/device-native.ts#L827-L854)*

### `removeFileQuietly(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- **Tries the following:**
  - Returns `false` if `!fs.existsSync(filePath)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Returns `true`.
  **On failure:**
    - Returns `false`.

*Source: [device-native.ts:856–864](../../../../packages/vibestack/src/device-native.ts#L856-L864)*

### `runNativeDevice(opts)`

*Takes `opts` (`NativeRunOptions`); asynchronously returns `Promise<NativeRunResult>`.*

- Sets `mode` to `opts.mode ?? detectNativeMode(opts.appDir)`.
- Throws `NativeDeviceError` if `mode` is "web".
- Sets `plan` to `undefined`.
- **If** `mode` is "capacitor":
  - Throws `NativeDeviceError` if `opts.platform` is not "ios" and `opts.platform` is not "android".
  - Throws `NativeDeviceError` if `opts.serverUrl` is missing or false.
  - Updates `plan = planCapacitorDev({ appDir: opts.appDir, platform: opts.plat…`.
- **Otherwise:**
  - **If** `mode` is "tauri":
    - Updates `plan = planTauriDev({ appDir: opts.appDir, platform: opts.platform…`.
  - **Otherwise:**
    - Throws `NativeDeviceError` if `opts.platform` is not "ios" and `opts.platform` is not "android".
    - Updates `plan = planUniffiDev({ appDir: opts.appDir, platform: opts.platfor…`.
- Sets `execute` to `opts.executor ?? execNativeStep`.
- Sets `ephemeralPath` to `plan.ephemeralConfigPath`.
- Sets `cleanedEphemeralConfig` to `false`.
- Sets `cleanupEphemeral` to `() => { if (ephemeralPath !== undefined && removeFileQuietly(ephemeralPath)) { clea…`.
- Sets `onSignal` to `() => { cleanupEphemeral(); }`.
- **If** `ephemeralPath` is present and `plan.ephemeralConfig` is present:
  - Calls `fs.mkdirSync(path.dirname(ephemeralPath), { recursive: true })`.
  - Calls `fs.writeFileSync(ephemeralPath, `${JSON.stringify(plan.ephemeralConfig, null, 2)}\n`, "…`.
  - **For each `signal` in `CLEANUP_SIGNALS`:**
    - Calls `process.once(signal, onSignal)`.
- Sets `results` to `[]`.
- **Runs with guaranteed cleanup:**
  - **For each `step` in `plan.steps`:**
    - Awaits `execute(step)` (as `outcome`).
    - Sets `stepResult` to `{ step, ...outcome }`.
    - Appends `stepResult` to `results`.
    - Throws `NativeDeviceError` if `outcome.ok` is missing or false.
  - **If** `plan.depsHash` is present and `plan.depsHashPath` is present:
    - Calls `fs.mkdirSync(path.dirname(plan.depsHashPath), { recursive: true })`.
    - Calls `fs.writeFileSync(plan.depsHashPath, `${plan.depsHash}\n`, "utf8")`.
  **Always afterwards:**
    - **For each `signal` in `CLEANUP_SIGNALS`:**
      - Calls `process.off(signal, onSignal)`.
    - Calls `cleanupEphemeral()`.
- Returns `{ mode: plan.mode, platform: plan.platform, plan, results, cleanedEphemeralConfig, }`.

*Source: [device-native.ts:866–971](../../../../packages/vibestack/src/device-native.ts#L866-L971)*
