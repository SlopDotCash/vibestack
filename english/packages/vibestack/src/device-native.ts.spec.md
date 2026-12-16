# Module Specification: `device-native.ts`

- **Source:** `packages/vibestack/src/device-native.ts` (TypeScript, rev `b49cc6722bea`)
- **Coverage:** 54 explained · 0 partial · 0 opaque (54 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `NativeMode` | "capacitor" \| "tauri" \| "uniffi" \| "web" | `device-native.ts:L9` |
| export type | `NativePlatform` | "ios" \| "android" \| "desktop" | `device-native.ts:L10` |
| export type | `NativeDeviceErrorCode` | \| "NO_CONFIG" \| "UNSUPPORTED_OS" \| "EXPOSURE_REFUSED" \| "UNSUPPORTED_MODE" \| "COMMAND_FAILED" \| "INVALID_OPTION" | `device-native.ts:L11-L17` |
| export class | `NativeDeviceError` | extends Error | `device-native.ts:L19-L27` |
| export interface | `NativeCommandStep` | readonly `label: string`, readonly `command: string`, readonly `args: readonly string[]`, readonly `cwd: string`, readonly `env?: Readonly<Record<string, string>>`, readonly `shell: false` | `device-native.ts:L29-L36` |
| export interface | `NativeDevicePlan` | readonly `mode: Exclude<NativeMode, "web">`, readonly `platform: NativePlatform`, readonly `appDir: string`, readonly `serverUrl?: string`, readonly `steps: readonly NativeCommandStep[]`, readonly `ephemeralConfigPath?: string`, readonly `ephemeralConfig?: Readonly<Record<string, unknown>>`, readonly `depsHash?: string`, readonly `depsHashPath?: string`, readonly `warning?: string` | `device-native.ts:L38-L49` |
| export interface | `CapacitorDevOptions` | readonly `appDir: string`, readonly `platform: "ios" \| "android"`, readonly `serverUrl: string`, readonly `host?: string`, readonly `target?: string`, readonly `allowExposure?: boolean`, readonly `cacheDir?: string`, readonly `capBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L51-L61` |
| export interface | `TauriDevOptions` | readonly `appDir: string`, readonly `platform?: NativePlatform`, readonly `target?: string`, readonly `ports?: readonly number[]`, readonly `adbBin?: string`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L63-L71` |
| export interface | `UniffiDevOptions` | readonly `appDir: string`, readonly `platform: "ios" \| "android"`, readonly `target?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `androidActivity?: string`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `cargoBin?: string`, readonly `adbBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L73-L85` |
| export interface | `NativeStepResult` | readonly `step: NativeCommandStep`, readonly `ok: boolean`, readonly `exitCode: number`, readonly `stdout: string`, readonly `stderr: string` | `device-native.ts:L87-L93` |
| export type | `NativeCommandExecutor` | ( step: NativeCommandStep, ) => Promise<Omit<NativeStepResult, "step">> | `device-native.ts:L95-L97` |
| export interface | `NativeRunOptions` | readonly `appDir: string`, readonly `mode?: NativeMode`, readonly `platform?: NativePlatform`, readonly `serverUrl?: string`, readonly `host?: string`, readonly `target?: string`, readonly `ports?: readonly number[]`, readonly `allowExposure?: boolean`, readonly `cacheDir?: string`, readonly `capBin?: string`, readonly `cargoBin?: string`, readonly `adbBin?: string`, readonly `scheme?: string`, readonly `bundleId?: string`, readonly `androidActivity?: string`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `runtimePlatform?: NodeJS.Platform`, readonly `executor?: NativeCommandExecutor` | `device-native.ts:L99-L119` |
| export interface | `NativeRunResult` | readonly `mode: Exclude<NativeMode, "web">`, readonly `platform: NativePlatform`, readonly `plan: NativeDevicePlan`, readonly `results: readonly NativeStepResult[]`, readonly `cleanedEphemeralConfig: boolean` | `device-native.ts:L121-L127` |
| export interface | `CapacitorReleaseOptions` | readonly `appDir: string`, readonly `platform?: "ios" \| "android"`, readonly `capBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L673-L678` |
| export interface | `TauriReleaseOptions` | readonly `appDir: string`, readonly `platform?: NativePlatform`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L711-L716` |
| export interface | `UniffiReleaseOptions` | readonly `appDir: string`, readonly `platform: "ios" \| "android"`, readonly `libraryName?: string`, readonly `crateDir?: string`, readonly `cargoBin?: string`, readonly `runtimePlatform?: NodeJS.Platform` | `device-native.ts:L745-L752` |

## Behaviors

### `EXPOSURE` (exported value)

- **Author intent (jsdoc):** What serving the app on this computer's networks lets others do.
- **Contract (declared/inferred):** Returns `"Anyone on this network can open this server and read the project's files through it while it runs."`

**Execution sequence:**
1. Sets `EXPOSURE` to `"Anyone on this network can open this server and read the project's files through i…`.

<details>
<summary>Details & Provenance (`device-native.ts:L7`, status: explained)</summary>

- Raw return type: `"Anyone on this network can open this server and read the project's files through it while it runs."`
- Source span: `packages/vibestack/src/device-native.ts:7-7` (offsets `210..335`, hash `d33fcf84ffa1`)

</details>

### `isFile` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.statSync(filePath).isFile()`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`device-native.ts:L142-L148`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:142-148` (offsets `4114..4245`, hash `74a7db74fd55`)

</details>

### `isDir` (function)

- **Inputs:** `dirPath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.statSync(dirPath).isDirectory()`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`device-native.ts:L150-L156`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:150-156` (offsets `4247..4380`, hash `306f19c26fa6`)

</details>

### `findCapacitorConfig` (function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const name of CAPACITOR_CONFIG_FILES`:
   1. Stores as `candidate`: Calls `path.join(appDir, name)`.
   2. **If** `isFile(candidate)`:
      1. Returns `candidate`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L158-L164`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:158-164` (offsets `4382..4613`, hash `321ecd781535`)

</details>

### `findTauriConfig` (function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Loops (for-of)** over `const rel of [path.join("src-tauri", "tauri.conf.json"), "taur…`:
   1. Stores as `candidate`: Calls `path.join(appDir, rel)`.
   2. **If** `isFile(candidate)`:
      1. Returns `candidate`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L166-L172`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:166-172` (offsets `4615..4880`, hash `309633c5315c`)

</details>

### `hasUdlInSrc` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `srcDir`: Calls `path.join(dir, "src")`.
2. **If** `!isDir(srcDir)`:
   1. Returns `false`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readdirSync(srcDir).some((entry) => entry.endsWith(".udl") && isFile(path.join(srcDi…`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`device-native.ts:L174-L182`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:174-182` (offsets `4882..5157`, hash `649fcbe9fe10`)

</details>

### `readCargoTomlText` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `cargoToml`: Calls `path.join(dir, "Cargo.toml")`.
2. **If** `!isFile(cargoToml)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.readFileSync(cargoToml, "utf8")`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L184-L192`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:184-192` (offsets `5159..5409`, hash `936a40782fc2`)

</details>

### `cargoHasPackageSection` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `text`: Calls `readCargoTomlText(dir)`.
2. Returns result of: Calls `Boolean(text && /^\s*\[package\]/m.test(text))`.

<details>
<summary>Details & Provenance (`device-native.ts:L194-L197`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:194-197` (offsets `5411..5564`, hash `a7a332fc875c`)

</details>

### `cargoHasUniffiDep` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `text`: Calls `readCargoTomlText(dir)`.
2. Returns result of: Calls `Boolean(text && /^\s*uniffi\s*=/m.test(text))`.

<details>
<summary>Details & Provenance (`device-native.ts:L199-L202`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:199-202` (offsets `5566..5713`, hash `64119e5cea46`)

</details>

### `cargoHasUniffiFeature` (exported function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `text`: Calls `readCargoTomlText(dir)`.
2. **If** `!text`:
   1. Returns `false`.
3. Sets `featuresBlock` to `/\[features\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
4. Returns result of: Calls `Boolean(featuresBlock && /^\s*uniffi\s*=/m.test(featuresBlock))`.

<details>
<summary>Details & Provenance (`device-native.ts:L204-L209`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:204-209` (offsets `5715..5992`, hash `af3a12b8fd37`)

</details>

### `resolveUniffiTargetBase` (function)

- **Inputs:** `crateDir: string`, `appDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `envTarget`: Calls `process.env.CARGO_TARGET_DIR?.trim()`.
2. **If** `envTarget`:
   1. Returns `path.isAbsolute(envTarget) ? envTarget : (path.relative(crateDir, path.resolve(crateDir, …`.
3. **If** `crateDir !== appDir`:
   1. Stores as `rootToml`: Calls `readCargoTomlText(appDir)`.
   2. **If** `rootToml && /^\s*\[workspace\]/m.test(rootToml)`:
      1. Returns `path.relative(crateDir, path.join(appDir, "target")) || "target"`.
4. Returns `"target"`.

<details>
<summary>Details & Provenance (`device-native.ts:L211-L225`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/device-native.ts:211-225` (offsets `5994..6535`, hash `64afeb8eb017`)

</details>

### `findUniffiCrateDir` (exported function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `hasRootToml`: Calls `isFile(path.join(appDir, "uniffi.toml"))`.
2. **If** `hasUdlInSrc(appDir) || (hasRootToml && cargoHasPackageSection(appDir))`:
   1. Returns `appDir`.
3. Stores as `cratesDir`: Calls `path.join(appDir, "crates")`.
4. **If** `isDir(cratesDir)`:
   1. Sets `entries` to `undefined`.
   2. **Runs protected scope** with failure handling:
      1. Mutates state: entries = fs.readdirSync(cratesDir, { withFileTypes: true }).
      **On failure** (`any exception`):
         1. Mutates state: entries = [].
   3. Stores as `sorted`: Calls `entries.filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.na…`.
   4. **Loops (for-of)** over `const entry of sorted`:
      1. Stores as `crateDir`: Calls `path.join(cratesDir, entry.name)`.
      2. **If** `isFile(path.join(crateDir, "uniffi.toml")) || hasUdlInSrc(crateDir)`:
         1. Returns `crateDir`.
   5. **If** `hasRootToml`:
      1. **Loops (for-of)** over `const entry of sorted`:
         1. Stores as `crateDir`: Calls `path.join(cratesDir, entry.name)`.
         2. **If** `cargoHasUniffiDep(crateDir)`:
            1. Returns `crateDir`.
      2. **Loops (for-of)** over `const entry of sorted`:
         1. Stores as `crateDir`: Calls `path.join(cratesDir, entry.name)`.
         2. **If** `cargoHasPackageSection(crateDir)`:
            1. Returns `crateDir`.
5. **If** `hasRootToml`:
   1. Returns `appDir`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L227-L256`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:227-256` (offsets `6537..7710`, hash `38eaccb432ae`)

</details>

### `readJsonObject` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `Record<string, unknown> | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(filePath, "utf8"))`.
   2. Returns `typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? (parsed as Reco…`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L258-L267`, status: explained)</summary>

- Raw return type: `Record<string, unknown> | undefined`
- Source span: `packages/vibestack/src/device-native.ts:258-267` (offsets `7712..8061`, hash `658390accd7a`)

</details>

### `readCargoLibName` (function)

- **Inputs:** `crateDir: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `cargoToml`: Calls `path.join(crateDir, "Cargo.toml")`.
2. **If** `!isFile(cargoToml)`:
   1. Returns `undefined`.
3. **Runs protected scope** with failure handling:
   1. Stores as `text`: Calls `fs.readFileSync(cargoToml, "utf8")`.
   2. Sets `libBlock` to `/\[lib\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
   3. Sets `libName` to `libBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(libBlock)?.[1] : undefined`.
   4. **If** `libName`:
      1. Returns result of: Calls `libName.replaceAll("-", "_")`.
   5. Sets `pkgBlock` to `/\[package\][\s\S]*?(?:\n\[|$)/.exec(text)?.[0]`.
   6. Sets `pkgName` to `pkgBlock ? /^\s*name\s*=\s*"([^"]+)"/m.exec(pkgBlock)?.[1] : undefined`.
   7. Returns `pkgName ? pkgName.replaceAll("-", "_") : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L269-L283`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:269-283` (offsets `8063..8765`, hash `92abe2df38c6`)

</details>

### `normalizeHost` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `raw.trim().replace(/^\[(.*)\]$/, "$1").toLowerCase()`.

<details>
<summary>Details & Provenance (`device-native.ts:L285-L287`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/device-native.ts:285-287` (offsets `8767..8877`, hash `39e49834888b`)

</details>

### `isLoopbackHost` (exported function)

- **Inputs:** `host: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `normalizeHost(host)`.
2. Returns `normalized === "localhost" || normalized === "::1" || /^127(?:\.\d{1,3}){3}$/.test(normal…`.

<details>
<summary>Details & Provenance (`device-native.ts:L289-L292`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:289-292` (offsets `8879..9083`, hash `4c45e54a5244`)

</details>

### `detectNativeMode` (exported function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `NativeMode`

**Execution sequence:**
1. Stores as `resolved`: Calls `path.resolve(appDir)`.
2. **If** `findCapacitorConfig(resolved) !== undefined`:
   1. Returns `"capacitor"`.
3. **If** `findTauriConfig(resolved) !== undefined`:
   1. Returns `"tauri"`.
4. **If** `findUniffiCrateDir(resolved) !== undefined`:
   1. Returns `"uniffi"`.
5. Returns `"web"`.

<details>
<summary>Details & Provenance (`device-native.ts:L294-L300`, status: explained)</summary>

- Raw return type: `NativeMode`
- Source span: `packages/vibestack/src/device-native.ts:294-300` (offsets `9085..9407`, hash `5f9ab6048ee8`)

</details>

### `isCapacitorPluginDep` (function)

- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `name.startsWith("@capacitor/") || name.startsWith("@capacitor-community/") || name.starts…`.

<details>
<summary>Details & Provenance (`device-native.ts:L302-L308`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:302-308` (offsets `9409..9666`, hash `b240a2c86a2c`)

</details>

### `capacitorDepsHash` (exported function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `pkg`: Calls `readJsonObject(path.join(path.resolve(appDir), "package.json"))`.
2. Sets `entries` to `new Map<string, string>()`.
3. **Loops (for-of)** over `const field of ["dependencies", "devDependencies", "optionalDepe…`:
   1. Sets `section` to `pkg?.[field]`.
   2. **If** `typeof section !== "object" || section === null || Array.isArray(section)`:
      1. **[Opaque expression]** `continue;` (`device-native.ts:L315`).
   3. **Loops (for-of)** over `const [dep, version] of Object.entries(section as Record<string, unknown>)`:
      1. **If** `isCapacitorPluginDep(dep) && typeof version === "string"`:
         1. Mutates state: Stores ``${field}:${dep}`` → `version` in `entries`.
4. Stores as `canonical`: Calls `[...entries.entries()].sort(([a], [b]) => a.localeCompare(b))`.
5. Returns result of: Calls `crypto.createHash("sha256").update(JSON.stringify(canonical)).digest("hex")`.

<details>
<summary>Details & Provenance (`device-native.ts:L310-L324`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/device-native.ts:310-324` (offsets `9668..10487`, hash `4169a14838f3`)

</details>

### `readCachedHash` (function)

- **Inputs:** `hashPath: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns `fs.readFileSync(hashPath, "utf8").trim() || undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device-native.ts:L326-L332`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/device-native.ts:326-332` (offsets `10489..10666`, hash `34f886d4ba2e`)

</details>

### `planCapacitorDev` (exported function)

- **Inputs:** `opts: CapacitorDevOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(opts.appDir)`.
2. Stores as `configFile`: Calls `findCapacitorConfig(appDir)`.
3. **If** `configFile === undefined`:
   1. **Throws** `new NativeDeviceError( "NO_CONFIG", `No Capacitor config (capacitor.config.{ts,…`.
4. Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
5. **If** `opts.platform === "ios" && runtimePlatform !== "darwin"`:
   1. **Throws** `new NativeDeviceError("UNSUPPORTED_OS", "Capacitor --ios requires macOS with Xc…`.
6. Sets `parsedUrl` to `undefined`.
7. **Runs protected scope** with failure handling:
   1. Mutates state: parsedUrl = new URL(opts.serverUrl).
   **On failure** (`any exception`):
      1. **Throws** `new NativeDeviceError("INVALID_OPTION", `Invalid Capacitor dev serverUrl: "${op…`.
8. **If** `parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:"`:
   1. **Throws** `new NativeDeviceError("INVALID_OPTION", `Capacitor dev serverUrl must use http …`.
9. Sets `checkedHosts` to `[parsedUrl.hostname, ...(opts.host !== undefined ? [opts.host] : [])]`.
10. Stores as `exposedHost`: Calls `checkedHosts.find((candidate) => !isLoopbackHost(candidate))`.
11. **If** `exposedHost !== undefined && opts.allowExposure !== true`:
   1. **Throws** `new NativeDeviceError( "EXPOSURE_REFUSED", `Refusing non-loopback Capacitor dev…`.
12. Stores as `cacheDir`: Calls `path.resolve(opts.cacheDir ?? path.join(appDir, ".cache"))`.
13. Stores as `ephemeralConfigPath`: Calls `path.join(cacheDir, EPHEMERAL_CAP_CONFIG)`.
14. Sets `baseConfig` to `configFile.endsWith(".json") ? (readJsonObject(configFile) ?? {}) : {}`.
15. Sets `existingServer` to `typeof baseConfig.server === "object" && baseConfig.server !== null && !Array.isArr…`.
16. Sets `ephemeralConfig` to `{ ...baseConfig, server: { ...existingServer, url: opts.serverUrl, cleartext: true,…`.
17. Stores as `depsHash`: Calls `capacitorDepsHash(appDir)`.
18. Stores as `depsHashPath`: Calls `path.join(cacheDir, CAP_DEPS_HASH_FILE)`.
19. Stores as `previousHash`: Calls `readCachedHash(depsHashPath)`.
20. Sets `needsSync` to `previousHash === undefined || previousHash !== depsHash`.
21. Sets `capBin` to `opts.capBin ?? "cap"`.
22. Sets `stepEnv` to `{ VIBESTACK_CAP_DEV_URL: opts.serverUrl, VIBESTACK_CAP_DEV_CONFIG: ephemeralConfigP…`.
23. Sets `syncOrCopyStep` to `{ label: needsSync ? `capacitor sync (${opts.platform})` : `capacitor copy (${opts.…`.
24. Sets `runArgs` to `["run", opts.platform, "--no-sync", ...(opts.target ? ["--target", opts.target] : […`.
25. Sets `runStep` to `{ label: `capacitor run (${opts.platform})`, command: capBin, args: runArgs, cwd: a…`.
26. Returns `{ mode: "capacitor", platform: opts.platform, appDir, serverUrl: opts.serverUrl, steps: […`.

<details>
<summary>Details & Provenance (`device-native.ts:L334-L425`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:334-425` (offsets `10668..13981`, hash `a4d0241282ee`)

</details>

### `requireTauriContext` (function)

- **Inputs:** `rawAppDir: string`, `rawPlatform: NativePlatform | undefined`, `rawRuntimePlatform: NodeJS.Platform | undefined`, `iosMessage: string`
- **Contract (declared/inferred):** Returns `{ appDir: string; platform: NativePlatform; }`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(rawAppDir)`.
2. **If** `findTauriConfig(appDir) === undefined`:
   1. **Throws** `new NativeDeviceError("NO_CONFIG", `No Tauri config (src-tauri/tauri.conf.json)…`.
3. Sets `platform` to `rawPlatform ?? "desktop"`.
4. **If** `platform === "ios" && (rawRuntimePlatform ?? process.platform) !== "darwin"`:
   1. **Throws** `new NativeDeviceError("UNSUPPORTED_OS", iosMessage)`.
5. Returns `{ appDir, platform }`.

<details>
<summary>Details & Provenance (`device-native.ts:L427-L442`, status: explained)</summary>

- Raw return type: `{ appDir: string; platform: NativePlatform; }`
- Source span: `packages/vibestack/src/device-native.ts:427-442` (offsets `13983..14651`, hash `f2e8806815ce`)

</details>

### `requireUniffiContext` (function)

- **Inputs:** `rawAppDir: string`, `rawCrateDir: string | undefined`, `platform: "ios" | "android"`, `rawRuntimePlatform: NodeJS.Platform | undefined`, `rawLibraryName: string | undefined`, `iosMessage: string`
- **Contract (declared/inferred):** Returns `{ appDir: string; detectedCrateDir: string; libName: string; }`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(rawAppDir)`.
2. Sets `detectedCrateDir` to `rawCrateDir ? path.resolve(appDir, rawCrateDir) : findUniffiCrateDir(appDir)`.
3. **If** `detectedCrateDir === undefined`:
   1. **Throws** `new NativeDeviceError( "NO_CONFIG", `No UniFFI configuration (uniffi.toml or cr…`.
4. **If** `platform === "ios" && (rawRuntimePlatform ?? process.platform) !== "darwin"`:
   1. **Throws** `new NativeDeviceError("UNSUPPORTED_OS", iosMessage)`.
5. Sets `libName` to `rawLibraryName ?? readCargoLibName(detectedCrateDir) ?? "core"`.
6. Returns `{ appDir, detectedCrateDir, libName }`.

<details>
<summary>Details & Provenance (`device-native.ts:L444-L465`, status: explained)</summary>

- Raw return type: `{ appDir: string; detectedCrateDir: string; libName: string; }`
- Source span: `packages/vibestack/src/device-native.ts:444-465` (offsets `14653..15571`, hash `0e4c4f064a96`)

</details>

### `uniffiAndroidDirs` (function)

- **Inputs:** `appDir: string`
- **Contract (declared/inferred):** Returns `{ androidDir: string; jniLibsDir: string; kotlinOutDir: string; }`

**Execution sequence:**
1. Stores as `androidDir`: Calls `path.join(appDir, "android")`.
2. Returns `{ androidDir, jniLibsDir: path.join(androidDir, "app", "src", "main", "jniLibs"), kotlinO…`.

<details>
<summary>Details & Provenance (`device-native.ts:L467-L474`, status: explained)</summary>

- Raw return type: `{ androidDir: string; jniLibsDir: string; kotlinOutDir: string; }`
- Source span: `packages/vibestack/src/device-native.ts:467-474` (offsets `15573..15924`, hash `bc7b84fd45a7`)

</details>

### `uniffiBindgenStep` (function)

- **Inputs:** `label: string`, `cargoBin: string`, `detectedCrateDir: string`, `libraryPath: string`, `language: "swift" | "kotlin"`, `outDir: string`
- **Contract (declared/inferred):** Returns `NativeCommandStep`

**Execution sequence:**
1. Returns `{ label, command: cargoBin, args: ["run", "--bin", "uniffi-bindgen", "--", "generate", "-…`.

<details>
<summary>Details & Provenance (`device-native.ts:L476-L491`, status: explained)</summary>

- Raw return type: `NativeCommandStep`
- Source span: `packages/vibestack/src/device-native.ts:476-491` (offsets `15926..16346`, hash `2dd584e5c3cb`)

</details>

### `planTauriDev` (exported function)

- **Inputs:** `opts: TauriDevOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `{ appDir, platform }`: Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios req…`.
2. Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
3. Sets `adbBin` to `opts.adbBin ?? "adb"`.
4. Sets `steps` to `[]`.
5. **If** `platform === "desktop"`:
   1. Calls `steps.push({ label: "tauri dev (desktop)", command: cargoBin, args: ["tauri", "dev"], c…`.
   **Otherwise:**
      1. **If** `platform === "ios"`:
         1. Calls `steps.push({ label: "tauri ios dev", command: cargoBin, args: ["tauri", "ios", "dev", .…`.
         **Otherwise:**
            1. **Loops (for-of)** over `const port of opts.ports ?? []`:
               1. Calls `steps.push({ label: `adb reverse tcp:${String(port)}`, command: adbBin, args: [ ...(opt…`.
            2. Calls `steps.push({ label: "tauri android dev", command: cargoBin, args: ["tauri", "android", …`.
6. Returns `{ mode: "tauri", platform, appDir, steps, }`.

<details>
<summary>Details & Provenance (`device-native.ts:L493-L551`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:493-551` (offsets `16348..17786`, hash `6a394dc1c133`)

</details>

### `planUniffiDev` (exported function)

- **Inputs:** `opts: UniffiDevOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `{ appDir, detectedCrateDir, libName }`: Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …`.
2. Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
3. Sets `adbBin` to `opts.adbBin ?? "adb"`.
4. Sets `featureArgs` to `cargoHasUniffiFeature(detectedCrateDir) ? ["--features", "uniffi"] : []`.
5. Stores as `targetBase`: Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)`.
6. Sets `steps` to `[]`.
7. **If** `opts.platform === "ios"`:
   1. Sets `scheme` to `opts.scheme ?? "App"`.
   2. Sets `bundleId` to `opts.bundleId ?? "dev.vibestack.app"`.
   3. Sets `simulator` to `opts.target ?? "booted"`.
   4. Stores as `derivedData`: Calls `path.join(".cache", "ios-build")`.
   5. Sets `destination` to `simulator === "booted" ? "platform=iOS Simulator,name=iPhone 16" : `platform=iOS Si…`.
   6. Calls `steps.push( { label: "cargo build (ios-sim)", command: cargoBin, args: ["build", ...fea…`.
   **Otherwise:**
      1. Stores as `{ androidDir, jniLibsDir, kotlinOutDir }`: Calls `uniffiAndroidDirs(appDir)`.
      2. Sets `activity` to `opts.androidActivity ?? "dev.vibestack.app/.MainActivity"`.
      3. Calls `steps.push( { label: "cargo ndk build (android)", command: cargoBin, args: ["ndk", "-t"…`.
8. Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

<details>
<summary>Details & Provenance (`device-native.ts:L553-L671`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:553-671` (offsets `17788..21224`, hash `6f1f034381f7`)

</details>

### `planCapacitorRelease` (exported function)

- **Inputs:** `opts: CapacitorReleaseOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `appDir`: Calls `path.resolve(opts.appDir)`.
2. **If** `findCapacitorConfig(appDir) === undefined`:
   1. **Throws** `new NativeDeviceError( "NO_CONFIG", `No Capacitor config (capacitor.config.{ts,…`.
3. Sets `runtimePlatform` to `opts.runtimePlatform ?? process.platform`.
4. **If** `opts.platform === "ios" && runtimePlatform !== "darwin"`:
   1. **Throws** `new NativeDeviceError("UNSUPPORTED_OS", "Capacitor --ios release requires macOS…`.
5. Sets `capBin` to `opts.capBin ?? "cap"`.
6. Sets `syncArgs` to `opts.platform ? ["sync", opts.platform] : ["sync"]`.
7. Returns `{ mode: "capacitor", platform: opts.platform ?? "desktop", appDir, steps: [ { label: opts…`.

<details>
<summary>Details & Provenance (`device-native.ts:L680-L709`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:680-709` (offsets `21414..22469`, hash `ff9720737f3c`)

</details>

### `planTauriRelease` (exported function)

- **Inputs:** `opts: TauriReleaseOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `{ appDir, platform }`: Calls `requireTauriContext( opts.appDir, opts.platform, opts.runtimePlatform, "Tauri --ios rel…`.
2. Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
3. Sets `args` to `platform === "desktop" ? ["tauri", "build"] : platform === "ios" ? ["tauri", "ios",…`.
4. Returns `{ mode: "tauri", platform, appDir, steps: [ { label: `tauri ${platform === "desktop" ? "b…`.

<details>
<summary>Details & Provenance (`device-native.ts:L718-L743`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:718-743` (offsets `22654..23366`, hash `0fc12421b04d`)

</details>

### `planUniffiRelease` (exported function)

- **Inputs:** `opts: UniffiReleaseOptions`
- **Contract (declared/inferred):** Returns `NativeDevicePlan`

**Execution sequence:**
1. Stores as `{ appDir, detectedCrateDir, libName }`: Calls `requireUniffiContext( opts.appDir, opts.crateDir, opts.platform, opts.runtimePlatform, …`.
2. Sets `cargoBin` to `opts.cargoBin ?? "cargo"`.
3. Stores as `targetBase`: Calls `resolveUniffiTargetBase(detectedCrateDir, appDir)`.
4. Sets `steps` to `[]`.
5. **If** `opts.platform === "ios"`:
   1. Stores as `deviceLib`: Calls `path.join(targetBase, "aarch64-apple-ios", "release", `lib${libName}.a`)`.
   2. Stores as `simLib`: Calls `path.join(targetBase, "aarch64-apple-ios-sim", "release", `lib${libName}.a`)`.
   3. Stores as `headersDir`: Calls `path.join(appDir, "ios", "Generated")`.
   4. Calls `steps.push( { label: "cargo build --release (ios)", command: cargoBin, args: ["build", …`.
   **Otherwise:**
      1. Stores as `{ androidDir, jniLibsDir, kotlinOutDir }`: Calls `uniffiAndroidDirs(appDir)`.
      2. Calls `steps.push( { label: "cargo ndk build --release (android)", command: cargoBin, args: ["…`.
6. Returns `{ mode: "uniffi", platform: opts.platform, appDir, steps, }`.

<details>
<summary>Details & Provenance (`device-native.ts:L754-L825`, status: explained)</summary>

- Raw return type: `NativeDevicePlan`
- Source span: `packages/vibestack/src/device-native.ts:754-825` (offsets `23617..26125`, hash `b827d5ba1559`)

</details>

### `execNativeStep` (exported function)

- **Inputs:** `step: NativeCommandStep`
- **Contract (declared/inferred):** Returns `Promise<Omit<NativeStepResult, "step">>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { execFile( step.command, step.args, { cwd: step.cwd, env: step.…`.

<details>
<summary>Details & Provenance (`device-native.ts:L827-L854`, status: explained)</summary>

- Raw return type: `Promise<Omit<NativeStepResult, "step">>`
- Source span: `packages/vibestack/src/device-native.ts:827-854` (offsets `26127..26855`, hash `edf6aa031023`)

</details>

### `removeFileQuietly` (function)

- **Inputs:** `filePath: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. **If** `!fs.existsSync(filePath)`:
      1. Returns `false`.
   2. Calls `fs.rmSync(filePath, { force: true })`.
   3. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`device-native.ts:L856-L864`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device-native.ts:856-864` (offsets `26857..27063`, hash `5d622e2be56d`)

</details>

### `runNativeDevice` (exported function)

- **Inputs:** `opts: NativeRunOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<NativeRunResult>`

**Execution sequence:**
1. Sets `mode` to `opts.mode ?? detectNativeMode(opts.appDir)`.
2. **If** `mode === "web"`:
   1. **Throws** `new NativeDeviceError( "UNSUPPORTED_MODE", `No native app configuration (Capaci…`.
3. Sets `plan` to `undefined`.
4. **If** `mode === "capacitor"`:
   1. **If** `opts.platform !== "ios" && opts.platform !== "android"`:
      1. **Throws** `new NativeDeviceError("INVALID_OPTION", "Capacitor dev requires --ios or --andr…`.
   2. **If** `!opts.serverUrl`:
      1. **Throws** `new NativeDeviceError("INVALID_OPTION", "Capacitor dev requires serverUrl.")`.
   3. Mutates state: plan = planCapacitorDev({ appDir: opts.appDir, platform: opts.plat….
   **Otherwise:**
      1. **If** `mode === "tauri"`:
         1. Mutates state: plan = planTauriDev({ appDir: opts.appDir, platform: opts.platform….
         **Otherwise:**
            1. **If** `opts.platform !== "ios" && opts.platform !== "android"`:
               1. **Throws** `new NativeDeviceError("INVALID_OPTION", "UniFFI dev requires --ios or --android…`.
            2. Mutates state: plan = planUniffiDev({ appDir: opts.appDir, platform: opts.platfor….
5. Sets `execute` to `opts.executor ?? execNativeStep`.
6. Sets `ephemeralPath` to `plan.ephemeralConfigPath`.
7. Sets `cleanedEphemeralConfig` to `false`.
8. Sets `cleanupEphemeral` to `() => { if (ephemeralPath !== undefined && removeFileQuietly(ephemeralPath)) { clea…`.
9. Sets `onSignal` to `() => { cleanupEphemeral(); }`.
10. **If** `ephemeralPath !== undefined && plan.ephemeralConfig !== undefined`:
   1. Calls `fs.mkdirSync(path.dirname(ephemeralPath), { recursive: true })`.
   2. Calls `fs.writeFileSync(ephemeralPath, `${JSON.stringify(plan.ephemeralConfig, null, 2)}\n`, "…`.
   3. **Loops (for-of)** over `const signal of CLEANUP_SIGNALS`:
      1. Calls `process.once(signal, onSignal)`.
11. Sets `results` to `[]`.
12. **Ensures cleanup afterwards** around:
   1. **Loops (for-of)** over `const step of plan.steps`:
      1. Stores as `outcome`: Awaits `execute(step)`.
      2. Sets `stepResult` to `{ step, ...outcome }`.
      3. Calls `results.push(stepResult)`.
      4. **If** `!outcome.ok`:
         1. **Throws** `new NativeDeviceError( "COMMAND_FAILED", `${step.label} (${[step.command, ...st…`.
   2. **If** `plan.depsHash !== undefined && plan.depsHashPath !== undefined`:
      1. Calls `fs.mkdirSync(path.dirname(plan.depsHashPath), { recursive: true })`.
      2. Calls `fs.writeFileSync(plan.depsHashPath, `${plan.depsHash}\n`, "utf8")`.
   **Always afterwards (finally):**
      1. **Loops (for-of)** over `const signal of CLEANUP_SIGNALS`:
         1. Calls `process.off(signal, onSignal)`.
      2. Calls `cleanupEphemeral()`.
13. Returns `{ mode: plan.mode, platform: plan.platform, plan, results, cleanedEphemeralConfig, }`.

<details>
<summary>Details & Provenance (`device-native.ts:L866-L971`, status: explained)</summary>

- Raw return type: `Promise<NativeRunResult>`
- Source span: `packages/vibestack/src/device-native.ts:866-971` (offsets `27065..30574`, hash `1ddb23cdd906`)

</details>
