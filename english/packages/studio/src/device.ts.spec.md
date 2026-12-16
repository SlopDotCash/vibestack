# Module Specification: `device.ts`

- **Source:** `packages/studio/src/device.ts` (TypeScript, rev `dfafb07a04f5`)
- **Coverage:** 23 explained · 0 partial · 0 opaque (23 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `NonEmpty` | readonly [T, ...T[]] | `device.ts:L9` |
| export interface | `DeviceCommand` | readonly `device: "phone" \| "ios" \| "android"`, readonly `command: string` — *Intent: A device the app can be opened on, and the project's command that opens it there.* | `device.ts:L12` |
| export interface | `DeviceView` | readonly `local?: string`, readonly `network?: { readonly urls: NonEmpty<string>; readonly warning: string; readonly q…`, readonly `commands: readonly DeviceCommand[]` — *Intent: Where a phone, simulator or emulator opens the project's app, as Studio found it answering.* | `device.ts:L15-L22` |
| export interface | `QrCode` | readonly `size: number`, readonly `modules: string` — *Intent: The first network address as a QR code: its width in modules, and an SVG path that draws its dark ones.* | `device.ts:L25` |
| interface | `Served` | readonly `dir: string`, readonly `local?: string`, readonly `network: readonly string[]`, readonly `reusePort?: number` | `device.ts:L35` |

## Behaviors

### `qrCodeOf` (function)

- **Author intent (jsdoc):** `text` as a QR code with a two-module border.
- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `QrCode`

**Execution sequence:**
1. Stores as `{ data, size }`: Calls `encode(text, { border: 2 })`.
2. Returns `{ size, modules: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${String(x)…`.

<details>
<summary>Details & Provenance (`device.ts:L28-L31`, status: explained)</summary>

- Raw return type: `QrCode`
- Source span: `packages/studio/src/device.ts:28-31` (offsets `1611..1851`, hash `cc4f64882168`)

</details>

### `parseCommandPort` (function)

- **Inputs:** `command: string | undefined`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. **If** `!command`:
   1. Returns `undefined`.
2. Stores as `match`: Calls `/(?:^|\s)(?:--port|-p)(?:\s+|=)(\d+)\b/.exec(command)`.
3. **If** `!match`:
   1. Returns `undefined`.
4. Stores as `port`: Calls `Number(match[1])`.
5. Returns `Number.isInteger(port) && port > 0 && port <= 65535 ? port : undefined`.

<details>
<summary>Details & Provenance (`device.ts:L43-L49`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/studio/src/device.ts:43-49` (offsets `2200..2529`, hash `c9946ad99159`)

</details>

### `shellWord` (function)

- **Inputs:** `word: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `/^[\w./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

<details>
<summary>Details & Provenance (`device.ts:L51`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/device.ts:51-51` (offsets `2531..2639`, hash `03ce698d9b63`)

</details>

### `realDir` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `fs.realpathSync(dir)`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L52`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/device.ts:52-52` (offsets `2640..2742`, hash `772d2b9a3b82`)

</details>

### `inside` (function)

- **Inputs:** `root: string`, `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `relative`: Calls `path.relative(root, dir)`.
2. Returns `!path.isAbsolute(relative) && relative.split(path.sep)[0] !== ".."`.

<details>
<summary>Details & Provenance (`device.ts:L53`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/device.ts:53-53` (offsets `2743..2911`, hash `d49254ae19ec`)

</details>

### `servedAt` (function)

- **Inputs:** `root: string`, `port: number`, `addresses: readonly string[]`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Served | undefined>`

**Execution sequence:**
1. Stores as `reachableLan`: Calls `(await Promise.all(addresses.map(async (host) => (await accepts(host, port)) ? [host] :…`.
2. Sets `reachable` to `["localhost", ...reachableLan]`.
3. **Loops (for-of)** over `const protocol of ["http", "https"]`:
   1. Sets `at` to `(host: string) => `${protocol}://${host}:${String(port)}/``.
   2. Sets `folderAt` to `async (host: string) => { const answered = await appDirAt(at(host)); const parsed =…`.
   3. Stores as `endpoints`: Calls `(await Promise.all(reachable.map(async (host) => { const dir = await folderAt(host); re…`.
   4. Sets `first` to `endpoints[0]`.
   5. **If** `first === undefined`:
      1. **[Opaque expression]** `continue;` (`device.ts:L70`).
   6. Sets `{ dir }` to `first`.
   7. Sets `local` to `first.host === "localhost" ? at(first.host) : undefined`.
   8. Stores as `network`: Calls `endpoints.filter((endpoint) => endpoint.dir === dir && endpoint.host !== "localhost").m…`.
   9. Sets `reuse` to `protocol === "http" && local !== undefined && addresses[0] !== undefined && network…`.
   10. Returns `{ dir, ...(local === undefined ? {} : { local }), network, ...(reuse ? { reusePort: port …`.
4. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L55-L78`, status: explained)</summary>

- Raw return type: `Promise<Served | undefined>`
- Source span: `packages/studio/src/device.ts:55-78` (offsets `2913..4403`, hash `42c63fa9312f`)

</details>

### `portOfUrl` (function)

- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `number | undefined`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Sets `parsed` to `new URL(raw)`.
   2. **If** `parsed.port`:
      1. Stores as `port`: Calls `Number(parsed.port)`.
      2. Returns `Number.isInteger(port) && port > 0 && port < 65536 ? port : undefined`.
   3. Returns `parsed.protocol === "https:" ? 443 : parsed.protocol === "http:" ? 80 : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L80-L91`, status: explained)</summary>

- Raw return type: `number | undefined`
- Source span: `packages/studio/src/device.ts:80-91` (offsets `4405..4786`, hash `b7821c2df5ea`)

</details>

### `detectProjectNative` (function)

- **Inputs:** `root: string`, `servedDir?: string`
- **Contract (declared/inferred):** Returns `{ mode: Exclude<NativeMode, "web">; relDir: string; } | undefined`

**Execution sequence:**
1. Sets `candidates` to `[]`.
2. Sets `add` to `(dir: string) => { const abs = realDir(dir); if (abs !== undefined && inside(root, …`.
3. **If** `servedDir`:
   1. Calls `add(servedDir)`.
4. Calls `add(root)`.
5. Calls `add(path.join(root, DEFAULT_APP))`.
6. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const rel of Object.values(loadConfig(root).spec.owners)`:
      1. Calls `add(path.join(root, rel))`.
   **On failure** (`any exception`): handles via `undefined`.
7. Stores as `appsDir`: Calls `path.join(root, "apps")`.
8. **If** `fs.existsSync(appsDir)`:
   1. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(appsDir, { withFileTypes: true }).…`:
         1. **If** `entry.isDirectory()`:
            1. Calls `add(path.join(appsDir, entry.name))`.
      **On failure** (`any exception`): handles via `undefined`.
9. **Loops (for-of)** over `const dir of candidates`:
   1. Stores as `mode`: Calls `detectNativeMode(dir)`.
   2. **If** `mode !== "web"`:
      1. Sets `rel` to `path.relative(root, dir).split(path.sep).join("/") || "."`.
      2. Returns `{ mode, relDir: rel }`.
10. Returns `undefined`.

<details>
<summary>Details & Provenance (`device.ts:L93-L121`, status: explained)</summary>

- Raw return type: `{ mode: Exclude<NativeMode, "web">; relDir: string; } | undefined`
- Source span: `packages/studio/src/device.ts:93-121` (offsets `4788..5914`, hash `1ab3dcbf8bec`)

</details>

### `dirHasVite` (function)

- **Inputs:** `dir: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `VITE_CONFIG_FILES.some((f) => fs.existsSync(path.join(dir, f)))`:
   1. Returns `true`.
2. Stores as `scripts`: Calls `packageScripts(dir)`.
3. **If** `scripts.cli !== undefined || scripts.dev?.includes("vite") === true`:
   1. Returns `true`.
4. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
   2. Returns result of: Calls `["vite", "vibelang-vite", "react"].some((dep) => raw.dependencies?.[dep] !== undefined …`.
   **On failure** (`any exception`):
      1. Returns `false`.

<details>
<summary>Details & Provenance (`device.ts:L125-L135`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/device.ts:125-135` (offsets `6063..6644`, hash `60d19b38094e`)

</details>

### `candidatePortsFor` (exported function)

- **Author intent (jsdoc):** Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.
- **Inputs:** `project: string`, `started?: string`
- **Contract (declared/inferred):** Returns `number[]`

**Execution sequence:**
1. Sets `root` to `realDir(project) ?? project`.
2. Sets `studioDev` to `undefined`.
3. Sets `exploreCommand` to `undefined`.
4. Sets `exploreUrl` to `undefined`.
5. Sets `langs` to `new Set<string>()`.
6. Sets `ownerDirs` to `[]`.
7. **Runs protected scope** with failure handling:
   1. Stores as `config`: Calls `loadConfig(root)`.
   2. Mutates state: studioDev = config.studio.dev.
   3. Mutates state: exploreCommand = config.explore?.command.
   4. Mutates state: exploreUrl = config.explore?.url.
   5. Stores as `ownerConfigs`: Calls `Object.values(config.spec.ownerConfigs)`.
   6. **If** `ownerConfigs.length > 0`:
      1. **Loops (for-of)** over `const owner of ownerConfigs`:
         1. **Loops (for-of)** over `const t of owner.targets`:
            1. Calls `langs.add(t)`.
         2. Calls `ownerDirs.push(owner.dir ? path.join(root, owner.dir) : root)`.
      **Otherwise:**
         1. **If** `fs.existsSync(path.join(root, "vibestack.json"))`:
            1. Calls `langs.add(config.defaults.lang)`.
   **On failure** (`any exception`): handles via `undefined`.
8. Sets `startedPort` to `started === undefined ? undefined : portOfUrl(started)`.
9. Sets `configuredPort` to `parseCommandPort(studioDev) ?? parseCommandPort(exploreCommand) ?? (exploreUrl ? po…`.
10. **If** `configuredPort !== undefined`:
   1. Returns `[...new Set([ ...(startedPort !== undefined ? [startedPort] : []), configuredPort, ])]`.
11. Sets `hasNode` to `fs.existsSync(path.join(root, "package.json")) || fs.existsSync(path.join(root, "pn…`.
12. Sets `hasPython` to `fs.existsSync(path.join(root, "pyproject.toml")) || langs.has("python")`.
13. Stores as `hasAnchor`: Calls `fs.existsSync(path.join(root, "Anchor.toml"))`.
14. Sets `hasRust` to `(fs.existsSync(path.join(root, "Cargo.toml")) && !hasAnchor) || langs.has("rust")`.
15. Sets `ports` to `[]`.
16. **If** `startedPort !== undefined`:
   1. Calls `ports.push(startedPort)`.
17. **If** `hasNode`:
   1. Sets `appDirs` to `[root, path.join(root, DEFAULT_APP), ...ownerDirs]`.
   2. Stores as `appsDir`: Calls `path.join(root, "apps")`.
   3. **If** `fs.existsSync(appsDir)`:
      1. **Runs protected scope** with failure handling:
         1. **Loops (for-of)** over `const entry of fs.readdirSync(appsDir, { withFileTypes: true })`:
            1. **If** `entry.isDirectory()`:
               1. Calls `appDirs.push(path.join(appsDir, entry.name))`.
         **On failure** (`any exception`): handles via `undefined`.
   4. Stores as `isVite`: Calls `appDirs.some((dir) => dirHasVite(dir))`.
   5. **If** `isVite`:
      1. Calls `ports.push(...Array.from({ length: VITE_PORTS_TRIED }, (_, offset) => VITE_PORT + offse…`.
      **Otherwise:**
         1. Calls `ports.push(...API_DEFAULT_PORTS)`.
18. **If** `hasPython`:
   1. Calls `ports.push(...PYTHON_DEFAULT_PORTS)`.
19. **If** `hasRust`:
   1. Calls `ports.push(...API_DEFAULT_PORTS)`.
20. Returns `[...new Set(ports)]`.

<details>
<summary>Details & Provenance (`device.ts:L138-L204`, status: explained)</summary>

- Raw return type: `number[]`
- Source span: `packages/studio/src/device.ts:138-204` (offsets `6759..9344`, hash `89b54f76cc2e`)

</details>

### `deviceView` (exported function)

- **Author intent (jsdoc):** Where an app of `project` answers, on ecosystem-scoped ports or at `started`, the address of the app Studio runs.
- **Inputs:** `project: string`, `started?: string`, `options?: { platform?: NodeJS.Platform }`
- **Contract (declared/inferred):** Asynchronously returns `Promise<DeviceView>`

**Execution sequence:**
1. Sets `root` to `realDir(project) ?? project`.
2. Sets `platform` to `options?.platform ?? process.platform`.
3. Sets `studioDev` to `undefined`.
4. Sets `exploreCommand` to `undefined`.
5. **Runs protected scope** with failure handling:
   1. Stores as `config`: Calls `loadConfig(root)`.
   2. Mutates state: studioDev = config.studio.dev.
   3. Mutates state: exploreCommand = config.explore?.command.
   **On failure** (`any exception`): handles via `undefined`.
6. Stores as `ports`: Calls `candidatePortsFor(root, started)`. *(callee intent: Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.)*
7. Sets `addresses` to `ports.length > 0 ? lanAddresses() : []`.
8. Stores as `found`: Calls `(await Promise.all(ports.map((port) => servedAt(root, port, addresses)))).filter((serve…`.
9. Stores as `shared`: Calls `found.find((served) => served.network.length > 0)`.
10. Sets `app` to `found.find((served) => served.network.length === 0 && (shared === undefined || serv…`.
11. Sets `served` to `shared ?? app`.
12. Sets `hasCli` to `packageScripts(root).cli !== undefined`.
13. Stores as `native`: Calls `detectProjectNative(root, served?.dir)`.
14. Sets `commands` to `undefined`.
15. **If** `native !== undefined`:
   1. Sets `appRel` to `native.relDir`.
   2. Sets `isDefaultOrRoot` to `appRel === "." || appRel === DEFAULT_APP`.
   3. Sets `appFlag` to `isDefaultOrRoot ? "" : ` --app ${shellWord(appRel)}``.
   4. **If** `native.mode === "capacitor"`:
      1. Sets `chosen` to `appRel === DEFAULT_APP ? "" : (appRel === "." && !hasCli ? "" : ` --app ${shellWord…`.
      2. Sets `simulated` to `shared?.reusePort === undefined ? ` --host 127.0.0.1${chosen}` : `${chosen} --port …`.
      3. Sets `base` to `hasCli ? "pnpm cli device" : "vibestack device"`.
      4. Mutates state: commands = [ ...(hasCli && shared === undefined ? [{ device: "phone" a….
      **Otherwise:**
         1. **If** `native.mode === "tauri"`:
            1. Sets `base` to `hasCli ? "pnpm cli device" : "vibestack device"`.
            2. Mutates state: commands = [ ...(platform === "darwin" ? [{ device: "ios" as const, co….
            **Otherwise:**
               1. Mutates state: commands = [ ...(platform === "darwin" ? [{ device: "ios" as const, co….
   **Otherwise:**
      1. **If** `!hasCli`:
         1. Sets `hasWebServer` to `served !== undefined || Boolean(studioDev) || Boolean(exploreCommand)`.
         2. **If** `!hasWebServer`:
            1. Mutates state: commands = [].
            **Otherwise:**
               1. Sets `portFlag` to `shared?.reusePort !== undefined ? ` --port ${String(shared.reusePort)}` : ""`.
               2. Mutates state: commands = [ ...(shared === undefined ? [{ device: "phone" as const, c….
         **Otherwise:**
            1. Sets `named` to `served === undefined ? (fs.existsSync(path.join(root, DEFAULT_APP, "package.json"))…`.
            2. Sets `chosen` to `named === undefined || named === DEFAULT_APP ? "" : ` --app ${shellWord(named)}``.
            3. Sets `simulated` to `shared?.reusePort === undefined ? ` --host 127.0.0.1${chosen}` : `${chosen} --port …`.
            4. Mutates state: commands = named === undefined ? [] : [ ...(shared === undefined ? [{ ….
16. Sets `[first, ...more]` to `shared?.network ?? []`.
17. Returns `{ ...(app?.local === undefined ? {} : { local: app.local }), ...(first === undefined ? {}…`.

<details>
<summary>Details & Provenance (`device.ts:L207-L285`, status: explained)</summary>

- Raw return type: `Promise<DeviceView>`
- Source span: `packages/studio/src/device.ts:207-285` (offsets `9467..13837`, hash `e8bb254edb42`)

</details>
