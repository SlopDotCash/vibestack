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

Sets the exposure (`EXPOSURE`) to Anyone on this network can open this server and read the project's files through i….

*Source: [device-native.ts:7](../../../../packages/vibestack/src/device-native.ts#L7)*

### `isFile(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Tries to delegates to `fs.statSync(filePath).isFile()`; if that fails, returns false.

*Source: [device-native.ts:142–148](../../../../packages/vibestack/src/device-native.ts#L142-L148)*

### `isDir(dirPath)`

*Takes `dirPath` (`string`); returns `boolean`.*

- Tries to delegates to `fs.statSync(dirPath).isDirectory()`; if that fails, returns false.

*Source: [device-native.ts:150–156](../../../../packages/vibestack/src/device-native.ts#L150-L156)*

### `findCapacitorConfig(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Walks through each name in the capacitor config files (`CAPACITOR_CONFIG_FILES`):
  - Calls `path.join(appDir, name)`.
  - Returns the candidate if `isFile(candidate)`.
- Returns nothing (`undefined`).

*Source: [device-native.ts:158–164](../../../../packages/vibestack/src/device-native.ts#L158-L164)*

### `findTauriConfig(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Walks through each direction in `[path.join("src-tauri", "tauri.conf.json"), "tauri.conf.jso…`:
  - Calls `path.join(appDir, rel)`.
  - Returns the candidate if `isFile(candidate)`.
- Returns nothing (`undefined`).

*Source: [device-native.ts:166–172](../../../../packages/vibestack/src/device-native.ts#L166-L172)*

### `hasUdlInSrc(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Calls `path.join(dir, "src")`.
- Returns false if `!isDir(srcDir)`.
- Tries to delegates to `fs.readdirSync(srcDir).some((entry) => entry.endsWith(".udl") && isFile(path.join(srcDi…`; if that fails, returns false.

*Source: [device-native.ts:174–182](../../../../packages/vibestack/src/device-native.ts#L174-L182)*

### `readCargoTomlText(dir)`

*Takes `dir` (`string`); returns `string | undefined`.*

- Calls `path.join(dir, "Cargo.toml")`.
- Returns nothing (`undefined`) if `!isFile(cargoToml)`.
- Tries to delegates to `fs.readFileSync(cargoToml, "utf8")`; if that fails, returns nothing (`undefined`).

*Source: [device-native.ts:184–192](../../../../packages/vibestack/src/device-native.ts#L184-L192)*

### `cargoHasPackageSection(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)`, then delegates to `Boolean(text && /^\s*\[package\]/m.test(text))`.

*Source: [device-native.ts:194–197](../../../../packages/vibestack/src/device-native.ts#L194-L197)*

### `cargoHasUniffiDep(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)`, then delegates to `Boolean(text && /^\s*uniffi\s*=/m.test(text))`.

*Source: [device-native.ts:199–202](../../../../packages/vibestack/src/device-native.ts#L199-L202)*

### `cargoHasUniffiFeature(dir)`

*Takes `dir` (`string`); returns `boolean`.*

Calls `readCargoTomlText(dir)`, returns false if the text is missing, sets the features block to `/\[features\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`, and delegates to `Boolean(featuresBlock && /^\s*uniffi\s*=/m.test(featuresBlock))`.

*Source: [device-native.ts:204–209](../../../../packages/vibestack/src/device-native.ts#L204-L209)*

### `resolveUniffiTargetBase(crateDir, appDir)`

*Takes `crateDir` (`string`) and `appDir` (`string`); returns `string`.*

- Calls `process.env.CARGO_TARGET_DIR?.trim()`.
- Returns `path.isAbsolute(envTarget) ? envTarget : (path.relative(crateDir, path.resolve(crateDir, …` if the environment target exists.
- When the crate directory is not the app directory:
  - Calls `readCargoTomlText(appDir)`.
  - Returns path.relative(crateDir, path.join(appDir, "target")) || "target if the root toml exists and `/^\s*\[workspace\]/m.test(rootToml)`.
- Returns "target".

*Source: [device-native.ts:211–225](../../../../packages/vibestack/src/device-native.ts#L211-L225)*

### `findUniffiCrateDir(appDir)`

*Takes `appDir` (`string`); returns `string | undefined`.*

- Calls `isFile(path.join(appDir, "uniffi.toml"))`.
- Returns the app directory if `hasUdlInSrc(appDir)` or the has root toml exists and `cargoHasPackageSection(appDir)`.
- Calls `path.join(appDir, "crates")`.
- When `isDir(cratesDir)`:
  - Sets the entries to nothing (`undefined`).
  - Tries to updates the entries to `fs.readdirSync(cratesDir, { withFileTypes: true })`; if that fails, updates the entries to an empty list.
  - Calls `entries.filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.na…`.
  - Walks through each entry in the sorted:
    - Calls `path.join(cratesDir, entry.name)`.
    - Returns the crate directory if `isFile(path.join(crateDir, "uniffi.toml"))` or `hasUdlInSrc(crateDir)`.
  - When the has root toml exists:
    - Walks through each entry in the sorted:
      - Calls `path.join(cratesDir, entry.name)`.
      - Returns the crate directory if `cargoHasUniffiDep(crateDir)`.
    - Walks through each entry in the sorted:
      - Calls `path.join(cratesDir, entry.name)`.
      - Returns the crate directory if `cargoHasPackageSection(crateDir)`.
- Returns the app directory when the has root toml exists, otherwise returns nothing (`undefined`).

*Source: [device-native.ts:227–256](../../../../packages/vibestack/src/device-native.ts#L227-L256)*

### `readJsonObject(filePath)`

*Takes `filePath` (`string`); returns `Record<string, unknown> | undefined`.*

- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
  - Returns whether the parsed is an object and the parsed is set and `!Array.isArray(parsed) ? (parsed as Reco…`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device-native.ts:258–267](../../../../packages/vibestack/src/device-native.ts#L258-L267)*

### `readCargoLibName(crateDir)`

*Takes `crateDir` (`string`); returns `string | undefined`.*

- Calls `path.join(crateDir, "Cargo.toml")`.
- Returns nothing (`undefined`) if `!isFile(cargoToml)`.
- Tries the following:
  - Calls `fs.readFileSync(cargoToml, "utf8")`.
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

*Takes `raw` (`string`); returns `string`.*

Delegates to `raw.trim().replace(/^\[(.*)\]$/, "$1").toLowerCase()`.

*Source: [device-native.ts:285–287](../../../../packages/vibestack/src/device-native.ts#L285-L287)*

### `isLoopbackHost(host)`

*Takes `host` (`string`); returns `boolean`.*

Calls `normalizeHost(host)`, then returns whether the normalized is "localhost" or the normalized is "::1" or `/^127(?:\.\d{1,3}){3}$/.test(normal…`.

*Source: [device-native.ts:289–292](../../../../packages/vibestack/src/device-native.ts#L289-L292)*

### `detectNativeMode(appDir)`

*Takes `appDir` (`string`); returns `NativeMode`.*

Calls `path.resolve(appDir)`, returns "capacitor" if `findCapacitorConfig(resolved)` is not undefined, returns "tauri" if `findTauriConfig(resolved)` is not undefined, and returns "uniffi" when `findUniffiCrateDir(resolved)` is not undefined, otherwise returns "web".

*Source: [device-native.ts:294–300](../../../../packages/vibestack/src/device-native.ts#L294-L300)*

### `isCapacitorPluginDep(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the name starts with "@capacitor/" or the name starts with "@capacitor-community/" or `name.starts…`.

*Source: [device-native.ts:302–308](../../../../packages/vibestack/src/device-native.ts#L302-L308)*

### `capacitorDepsHash(appDir)`

*Takes `appDir` (`string`); returns `string`.*

- Calls `readJsonObject(path.join(path.resolve(appDir), "package.json"))`.
- Sets the entries to whether `new Map<string, string>()`.
- Walks through each field in `["dependencies", "devDependencies", "optionalDependencies",…`:
  - Sets the section to `pkg?.[field]`.
  - When `!(typeof section !== "object" || section === null || Array.isArray(section))`:
    - For each `[dep, version]` in `Object.entries(section as Record<string, unknown>)`:
      - If `isCapacitorPluginDep(dep)` and the version is a string, updates `Stores ``${field}:${dep}`` → `version` in `entries``.
- Calls `[...entries.entries()].sort(([a], [b]) => a.localeCompare(b))`.
- Delegates to `crypto.createHash("sha256").update(JSON.stringify(canonical)).digest("hex")`.

*Source: [device-native.ts:310–324](../../../../packages/vibestack/src/device-native.ts#L310-L324)*

### `readCachedHash(hashPath)`

*Takes `hashPath` (`string`); returns `string | undefined`.*

- Tries to returns whether `fs.readFileSync(hashPath, "utf8").trim()` or undefined exists; if that fails, returns nothing (`undefined`).

*Source: [device-native.ts:326–332](../../../../packages/vibestack/src/device-native.ts#L326-L332)*

### `planCapacitorDev(opts)`

*Takes `opts` (`CapacitorDevOptions`); returns `NativeDevicePlan`.*

- Calls `path.resolve(opts.appDir)`.
- Calls `findCapacitorConfig(appDir)`.
- Throws `NativeDeviceError` if the config file is missing.
- Sets the runtime platform to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if the opts' platform is "ios" and the runtime platform is not "darwin".
- Sets the parsed URL to nothing (`undefined`).
- Tries to updates the parsed URL to `new URL(opts.serverUrl)`; if that fails, throws `NativeDeviceError`.
- Throws `NativeDeviceError` if the parsed URL's protocol is neither "http:" nor "https:".
- Sets the checked hosts to whether `[parsedUrl.hostname, ...(opts.host` is not `undefined ? [opts.host] : [])]`.
- Finds the entry in the checked hosts where `!isLoopbackHost(candidate)`.
- Throws `NativeDeviceError` if the exposed host is present and the opts' allow exposure is not true.
- Calls `path.resolve(opts.cacheDir ?? path.join(appDir, ".cache"))`.
- Calls `path.join(cacheDir, EPHEMERAL_CAP_CONFIG)`.
- Sets the base config to `(readJsonObject(configFile) ?? {})` when the config file ends with ".json", otherwise an empty object.
- Sets the existing server to whether the base config's server is an object and the base config's server is set and `!Array.isArr…`.
- Sets the ephemeral config to `{ ...baseConfig, server: { ...existingServer, url: opts.serverUrl, cleartext: true,…`.
- Calls `capacitorDepsHash(appDir)`.
- Calls `path.join(cacheDir, CAP_DEPS_HASH_FILE)`.
- Calls `readCachedHash(depsHashPath)`.
- Sets the needs sync to whether the previous hash is missing or the previous hash is not the deps hash.
- Sets the cap bin to opts.capBin ?? "cap.
- Sets the step environment to `{ VIBESTACK_CAP_DEV_URL: opts.serverUrl, VIBESTACK_CAP_DEV_CONFIG: ephemeralConfigP…`.
- Sets the sync or copy step to `{ label: needsSync ? `capacitor sync (${opts.platform})` : `capacitor copy (${opts.…`.
- Sets the run arguments to `["run", opts.platform, "--no-sync", ...(opts.target ? ["--target", opts.target] : […`.
- Sets the run step to `{ label: `capacitor run (${opts.platform})`, command: capBin, args: runArgs, cwd: a…`.
- Returns `{ mode: "capacitor", platform: opts.platform, appDir, serverUrl: opts.serverUrl, steps: […`.

*Source: [device-native.ts:334–425](../../../../packages/vibestack/src/device-native.ts#L334-L425)*

### `requireTauriContext(rawAppDir, rawPlatform, rawRuntimePlatform, iosMessage)`

*Takes `rawAppDir` (`string`), `rawPlatform` (`NativePlatform | undefined`), `rawRuntimePlatform` (`NodeJS.Platform | undefined`), and `iosMessage` (`string`); returns `{ appDir: string; platform: NativePlatform; }`.*

- Calls `path.resolve(rawAppDir)`.
- Throws `NativeDeviceError` if `findTauriConfig(appDir)` is undefined.
- Sets the platform to rawPlatform ?? "desktop.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if the platform is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Returns `appDir` and `platform`.

*Source: [device-native.ts:427–442](../../../../packages/vibestack/src/device-native.ts#L427-L442)*

### `requireUniffiContext(rawAppDir, rawCrateDir, platform, rawRuntimePlatform, rawLibraryName, iosMessage)`

*Takes `rawAppDir` (`string`), `rawCrateDir` (`string | undefined`), `platform` (`"ios" | "android"`), `rawRuntimePlatform` (`NodeJS.Platform | undefined`), `rawLibraryName` (`string | undefined`), and `iosMessage` (`string`); returns `{ appDir: string; detectedCrateDir: string; libName: string; }`.*

- Calls `path.resolve(rawAppDir)`.
- Sets the detected crate directory to `path.resolve(appDir, rawCrateDir)` when the raw crate directory exists, otherwise `findUniffiCrateDir(appDir)`.
- Throws `NativeDeviceError` if the detected crate directory is missing.
- Throws `NativeDeviceError` (`"UNSUPPORTED_OS", iosMessage`) if the platform is "ios" and `(rawRuntimePlatform ?? process.platform)` is not "darwin".
- Sets the lib name to rawLibraryName ?? readCargoLibName(detectedCrateDir) ?? "core.
- Returns `appDir`, `detectedCrateDir`, and `libName`.

*Source: [device-native.ts:444–465](../../../../packages/vibestack/src/device-native.ts#L444-L465)*

### `uniffiAndroidDirs(appDir)`

*Takes `appDir` (`string`); returns `{ androidDir: string; jniLibsDir: string; kotlinOutDir: string; }`.*

Calls `path.join(appDir, "android")`, then returns `{ androidDir, jniLibsDir: path.join(androidDir, "app", "src", "main", "jniLibs"), kotlinO…`.

*Source: [device-native.ts:467–474](../../../../packages/vibestack/src/device-native.ts#L467-L474)*

### `uniffiBindgenStep(label, cargoBin, detectedCrateDir, libraryPath, language, outDir)`

*Takes `label` (`string`), `cargoBin` (`string`), `detectedCrateDir` (`string`), `libraryPath` (`string`), `language` (`"swift" | "kotlin"`), and `outDir` (`string`); returns `NativeCommandStep`.*

Returns `{ label, command: cargoBin, args: ["run", "--bin", "uniffi-bindgen", "--", "generate", "-…`.

*Source: [device-native.ts:476–491](../../../../packages/vibestack/src/device-native.ts#L476-L491)*

### `planTauriDev(opts)`

*Takes `opts` (`TauriDevOptions`); returns `NativeDevicePlan`.*

- Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios req…`.
- Sets the cargo bin to opts.cargoBin ?? "cargo.
- Sets the adb bin to opts.adbBin ?? "adb.
- Sets the steps to an empty list.
- When the platform is "desktop":
  - Appends `{ label: "tauri dev (desktop)", command: cargoBin, args: ["…` to the steps.
- Otherwise:
  - When the platform is "ios":
    - Appends `{ label: "tauri ios dev", command: cargoBin, args: ["tauri"…` to the steps.
  - Otherwise:
    - Walks through each port in `opts.ports ?? []`:
      - Appends `{ label: `adb reverse tcp:${String(port)}`, command: adbBin…` to the steps.
    - Appends `{ label: "tauri android dev", command: cargoBin, args: ["ta…` to the steps.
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
  - Calls `path.join(".cache", "ios-build")`.
  - Sets the destination to "platform=iOS Simulator,name=iPhone 16" when the simulator is "booted", otherwise ``platform=iOS Si…`.
  - Appends `{ label: "cargo build (ios-sim)", command: cargoBin, args: …` to the steps.
- Otherwise:
  - Calls `uniffiAndroidDirs(appDir)`.
  - Sets the activity to opts.androidActivity ?? "dev.vibestack.app/.MainActivity.
  - Appends `{ label: "cargo ndk build (android)", command: cargoBin, ar…` to the steps.
- Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

*Source: [device-native.ts:553–671](../../../../packages/vibestack/src/device-native.ts#L553-L671)*

### `planCapacitorRelease(opts)`

*Takes `opts` (`CapacitorReleaseOptions`); returns `NativeDevicePlan`.*

- Calls `path.resolve(opts.appDir)`.
- Throws `NativeDeviceError` if `findCapacitorConfig(appDir)` is undefined.
- Sets the runtime platform to `opts.runtimePlatform ?? process.platform`.
- Throws `NativeDeviceError` if the opts' platform is "ios" and the runtime platform is not "darwin".
- Sets the cap bin to opts.capBin ?? "cap.
- Sets the sync arguments to `["sync", opts.platform]` when `opts.platform`, otherwise `["sync"]`.
- Returns `{ mode: "capacitor", platform: opts.platform ?? "desktop", appDir, steps: [ { label: opts…`.

*Source: [device-native.ts:680–709](../../../../packages/vibestack/src/device-native.ts#L680-L709)*

### `planTauriRelease(opts)`

*Takes `opts` (`TauriReleaseOptions`); returns `NativeDevicePlan`.*

Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios rel…`, sets the cargo bin to opts.cargoBin ?? "cargo, sets the arguments to `["tauri", "build"]` when the platform is "desktop", otherwise whether the platform is `"ios" ? ["tauri", "ios",…`, and returns whether `{ mode: "tauri", platform, appDir, steps: [ { label: `tauri ${platform` is `"desktop" ? "b…`.

*Source: [device-native.ts:718–743](../../../../packages/vibestack/src/device-native.ts#L718-L743)*

### `planUniffiRelease(opts)`

*Takes `opts` (`UniffiReleaseOptions`); returns `NativeDevicePlan`.*

- Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …`.
- Sets the cargo bin to opts.cargoBin ?? "cargo.
- Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)`.
- Sets the steps to an empty list.
- When the opts' platform is "ios":
  - Calls `path.join(targetBase, "aarch64-apple-ios", "release", `lib${libName}.a`)`.
  - Calls `path.join(targetBase, "aarch64-apple-ios-sim", "release", `lib${libName}.a`)`.
  - Calls `path.join(appDir, "ios", "Generated")`.
  - Appends `{ label: "cargo build --release (ios)", command: cargoBin, …` to the steps.
- Otherwise:
  - Calls `uniffiAndroidDirs(appDir)`.
  - Appends `{ label: "cargo ndk build --release (android)", command: ca…` to the steps.
- Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

*Source: [device-native.ts:754–825](../../../../packages/vibestack/src/device-native.ts#L754-L825)*

### `execNativeStep(step)`

*Takes `step` (`NativeCommandStep`); returns `Promise<Omit<NativeStepResult, "step">>`.*

Returns `new Promise((resolve) => { execFile( step.command, step.args, { cwd: step.cwd, env: step.…`.

*Source: [device-native.ts:827–854](../../../../packages/vibestack/src/device-native.ts#L827-L854)*

### `removeFileQuietly(filePath)`

*Takes `filePath` (`string`); returns `boolean`.*

- Tries the following:
  - Returns false if `!fs.existsSync(filePath)`.
  - Calls `fs.rmSync(filePath, { force: true })`.
  - Returns true.
  On failure:
    - Returns false.

*Source: [device-native.ts:856–864](../../../../packages/vibestack/src/device-native.ts#L856-L864)*

### `runNativeDevice(opts)`

*Takes `opts` (`NativeRunOptions`); asynchronously returns `Promise<NativeRunResult>`.*

- Sets the mode to `opts.mode ?? detectNativeMode(opts.appDir)`.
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
- Sets the execute to `opts.executor ?? execNativeStep`.
- Sets the ephemeral path to the plan's ephemeral config path.
- Sets the cleaned ephemeral config to false.
- Sets the cleanup ephemeral to `() => { if (ephemeralPath !== undefined && removeFileQuietly(ephemeralPath)) { clea…`.
- Sets the on signal to `() => { cleanupEphemeral(); }`.
- When the ephemeral path is present and the plan's ephemeral config is present:
  - Calls `fs.mkdirSync(path.dirname(ephemeralPath), { recursive: true })`.
  - Calls `fs.writeFileSync(ephemeralPath, `${JSON.stringify(plan.ephemeralConfig, null, 2)}\n`, "…`.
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
    - Calls `fs.mkdirSync(path.dirname(plan.depsHashPath), { recursive: true })`.
    - Calls `fs.writeFileSync(plan.depsHashPath, `${plan.depsHash}\n`, "utf8")`.
  Always afterwards:
    - Walks through each signal in the cleanup signals (`CLEANUP_SIGNALS`):
      - Calls `process.off(signal, onSignal)`.
    - Calls `cleanupEphemeral()`.
- Returns `{ mode: plan.mode, platform: plan.platform, plan, results, cleanedEphemeralConfig, }`.

*Source: [device-native.ts:866–971](../../../../packages/vibestack/src/device-native.ts#L866-L971)*
