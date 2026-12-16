# device.ts

*Source: [packages/studio/src/device.ts](../../../../packages/studio/src/device.ts) · TypeScript · rev `dfafb07a04f5`*

## Types & Contracts

- **`NonEmpty`** *(type)* — readonly [T, ...T[]] · [device.ts:9](../../../../packages/studio/src/device.ts#L9)
- **`DeviceCommand`** *(interface)* — A device the app can be opened on, and the project's command that opens it there. (readonly `device: "phone" | "ios" | "android"`, readonly `command: string`) · [device.ts:12](../../../../packages/studio/src/device.ts#L12)
- **`DeviceView`** *(interface)* — Where a phone, simulator or emulator opens the project's app, as Studio found it answering. (readonly `local?: string`, readonly `network?: { readonly urls: NonEmpty<string>; readonly warning: string; readonly q…`, readonly `commands: readonly DeviceCommand[]`) · [device.ts:15–22](../../../../packages/studio/src/device.ts#L15-L22)
- **`QrCode`** *(interface)* — The first network address as a QR code: its width in modules, and an SVG path that draws its dark ones. (readonly `size: number`, readonly `modules: string`) · [device.ts:25](../../../../packages/studio/src/device.ts#L25)
- **`Served`** *(interface)* — readonly `dir: string`, readonly `local?: string`, readonly `network: readonly string[]`, readonly `reusePort?: number` · [device.ts:35](../../../../packages/studio/src/device.ts#L35)

## Behavior

### `qrCodeOf(text)`

`text` as a QR code with a two-module border.

*Takes `text: string`; returns `QrCode`.*

Calls `encode(text, { border: 2 })` (as `{ data, size }`), then returns `{ size, modules: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${String(x)…`.

*Source: [device.ts:28–31](../../../../packages/studio/src/device.ts#L28-L31)*

### `parseCommandPort(command)`

*Takes `command: string | undefined`; returns `number | undefined`.*

- Returns `undefined` if `command` is missing or false.
- Calls `/(?:^|\s)(?:--port|-p)(?:\s+|=)(\d+)\b/.exec(command)` (as `match`).
- Returns `undefined` if `match` is missing or false.
- Calls `Number(match[1])` (as `port`).
- Returns `Number.isInteger(port) && port > 0 && port <= 65535 ? port : undefined`.

*Source: [device.ts:43–49](../../../../packages/studio/src/device.ts#L43-L49)*

### `shellWord(word)`

*Takes `word: string`; returns `string`.*

Returns `/^[\w./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:51](../../../../packages/studio/src/device.ts#L51)*

### `realDir(dir)`

*Takes `dir: string`.*

- Tries to returns the result of `fs.realpathSync(dir)`; if that fails, returns `undefined`.

*Source: [device.ts:52](../../../../packages/studio/src/device.ts#L52)*

### `inside(root, dir)`

*Takes `root: string`, `dir: string`; returns `boolean`.*

Calls `path.relative(root, dir)` (as `relative`), then returns `!path.isAbsolute(relative) && relative.split(path.sep)[0] !== ".."`.

*Source: [device.ts:53](../../../../packages/studio/src/device.ts#L53)*

### `servedAt(root, port, addresses)`

*Takes `root: string`, `port: number`, `addresses: readonly string[]`; asynchronously returns `Promise<Served | undefined>`.*

- Calls `(await Promise.all(addresses.map(async (host) => (await accepts(host, port)) ? [host] :…` (as `reachableLan`).
- Computes `reachable` as `["localhost", ...reachableLan]`.
- **For const protocol of ["http", "https"]:**
  - Computes `at` as `(host: string) => `${protocol}://${host}:${String(port)}/``.
  - Computes `folderAt` as `async (host: string) => { const answered = await appDirAt(at(host)); const parsed =…`.
  - Calls `(await Promise.all(reachable.map(async (host) => { const dir = await folderAt(host); re…` (as `endpoints`).
  - Computes `first` as `endpoints[0]`.
  - If `first` is missing, reads `continue;`.
  - Computes `{ dir }` as `first`.
  - Computes `local` as `first.host === "localhost" ? at(first.host) : undefined`.
  - Calls `endpoints.filter((endpoint) => endpoint.dir === dir && endpoint.host !== "localhost").m…` (as `network`).
  - Computes `reuse` as `protocol === "http" && local !== undefined && addresses[0] !== undefined && network…`.
  - Returns `{ dir, ...(local === undefined ? {} : { local }), network, ...(reuse ? { reusePort: port …`.
- Returns `undefined`.

*Source: [device.ts:55–78](../../../../packages/studio/src/device.ts#L55-L78)*

### `portOfUrl(raw)`

*Takes `raw: string`; returns `number | undefined`.*

- **Tries the following:**
  - Computes `parsed` as `new URL(raw)`.
  - **If** `parsed.port`:
    - Calls `Number(parsed.port)` (as `port`).
    - Returns `Number.isInteger(port) && port > 0 && port < 65536 ? port : undefined`.
  - Returns `parsed.protocol === "https:" ? 443 : parsed.protocol === "http:" ? 80 : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [device.ts:80–91](../../../../packages/studio/src/device.ts#L80-L91)*

### `detectProjectNative(root, servedDir?)`

*Takes `root: string`, `servedDir: string`; returns `{ mode: Exclude<NativeMode, "web">; relDir: string; } | undefined`.*

- Computes `candidates` as `[]`.
- Computes `add` as `(dir: string) => { const abs = realDir(dir); if (abs !== undefined && inside(root, …`.
- If `servedDir`, calls `add(servedDir)`.
- Calls `add(root)`.
- Calls `add(path.join(root, DEFAULT_APP))`.
- **Tries the following:**
  - **For const rel of Object.values(loadConfig(root).spec.owners):**
    - Calls `add(path.join(root, rel))`.
  **On failure:** handles it with ``.
- Calls `path.join(root, "apps")` (as `appsDir`).
- **If** `fs.existsSync(appsDir)`:
  - **Tries the following:**
    - **For const entry of fs.readdirSync(appsDir, { withFileTypes: true }).…:**
      - If `entry.isDirectory()`, calls `add(path.join(appsDir, entry.name))`.
    **On failure:** handles it with ``.
- **For const dir of candidates:**
  - Calls `detectNativeMode(dir)` (as `mode`).
  - **If** `mode` is not "web":
    - Computes `rel` as `path.relative(root, dir).split(path.sep).join("/") || "."`.
    - Returns `{ mode, relDir: rel }`.
- Returns `undefined`.

*Source: [device.ts:93–121](../../../../packages/studio/src/device.ts#L93-L121)*

### `dirHasVite(dir)`

*Takes `dir: string`; returns `boolean`.*

- Returns `true` if `VITE_CONFIG_FILES.some((f) => fs.existsSync(path.join(dir, f)))`.
- Calls `packageScripts(dir)` (as `scripts`).
- Returns `true` if `scripts.cli` is present or `scripts.dev?.includes("vite")` is `true`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))` (as `raw`).
  - Returns the result of `["vite", "vibelang-vite", "react"].some((dep) => raw.dependencies?.[dep] !== undefined …`.
  **On failure:**
    - Returns `false`.

*Source: [device.ts:125–135](../../../../packages/studio/src/device.ts#L125-L135)*

### `candidatePortsFor(project, started?)`

Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.

*Takes `project: string`, `started: string`; returns `number[]`.*

- Computes `root` as `realDir(project) ?? project`.
- Computes `studioDev` as `undefined`.
- Computes `exploreCommand` as `undefined`.
- Computes `exploreUrl` as `undefined`.
- Computes `langs` as `new Set<string>()`.
- Computes `ownerDirs` as `[]`.
- **Tries the following:**
  - Calls `loadConfig(root)` (as `config`).
  - Updates `studioDev = config.studio.dev`.
  - Updates `exploreCommand = config.explore?.command`.
  - Updates `exploreUrl = config.explore?.url`.
  - Calls `Object.values(config.spec.ownerConfigs)` (as `ownerConfigs`).
  - **If** `ownerConfigs` is non-empty:
    - **For const owner of ownerConfigs:**
      - **For const t of owner.targets:**
        - Calls `langs.add(t)`.
      - Calls `ownerDirs.push(owner.dir ? path.join(root, owner.dir) : root)`.
  - **Otherwise:**
    - If `fs.existsSync(path.join(root, "vibestack.json"))`, calls `langs.add(config.defaults.lang)`.
  **On failure:** handles it with ``.
- Computes `startedPort` as `started === undefined ? undefined : portOfUrl(started)`.
- Computes `configuredPort` as `parseCommandPort(studioDev) ?? parseCommandPort(exploreCommand) ?? (exploreUrl ? po…`.
- Returns `[...new Set([ ...(startedPort !== undefined ? [startedPort] : []), configuredPort, ])]` if `configuredPort` is present.
- Computes `hasNode` as `fs.existsSync(path.join(root, "package.json")) || fs.existsSync(path.join(root, "pn…`.
- Computes `hasPython` as `fs.existsSync(path.join(root, "pyproject.toml")) || langs.has("python")`.
- Calls `fs.existsSync(path.join(root, "Anchor.toml"))` (as `hasAnchor`).
- Computes `hasRust` as `(fs.existsSync(path.join(root, "Cargo.toml")) && !hasAnchor) || langs.has("rust")`.
- Computes `ports` as `[]`.
- If `startedPort` is present, calls `ports.push(startedPort)`.
- **If** `hasNode`:
  - Computes `appDirs` as `[root, path.join(root, DEFAULT_APP), ...ownerDirs]`.
  - Calls `path.join(root, "apps")` (as `appsDir`).
  - **If** `fs.existsSync(appsDir)`:
    - **Tries the following:**
      - **For const entry of fs.readdirSync(appsDir, { withFileTypes: true }):**
        - If `entry.isDirectory()`, calls `appDirs.push(path.join(appsDir, entry.name))`.
      **On failure:** handles it with ``.
  - Calls `appDirs.some((dir) => dirHasVite(dir))` (as `isVite`).
  - **If** `isVite`:
    - Calls `ports.push(...Array.from({ length: VITE_PORTS_TRIED }, (_, offset) => VITE_PORT + offse…`.
  - **Otherwise:**
    - Calls `ports.push(...API_DEFAULT_PORTS)`.
- If `hasPython`, calls `ports.push(...PYTHON_DEFAULT_PORTS)`.
- If `hasRust`, calls `ports.push(...API_DEFAULT_PORTS)`.
- Returns `[...new Set(ports)]`.

*Source: [device.ts:138–204](../../../../packages/studio/src/device.ts#L138-L204)*

### `deviceView(project, started?, options?)`

Where an app of `project` answers, on ecosystem-scoped ports or at `started`, the address of the app Studio runs.

*Takes `project: string`, `started: string`, `options: { platform?: NodeJS.Platform }`; asynchronously returns `Promise<DeviceView>`.*

- Computes `root` as `realDir(project) ?? project`.
- Computes `platform` as `options?.platform ?? process.platform`.
- Computes `studioDev` as `undefined`.
- Computes `exploreCommand` as `undefined`.
- **Tries the following:**
  - Calls `loadConfig(root)` (as `config`).
  - Updates `studioDev = config.studio.dev`.
  - Updates `exploreCommand = config.explore?.command`.
  **On failure:** handles it with ``.
- Calls `candidatePortsFor(root, started)` — Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem. (as `ports`).
- Computes `addresses` as `ports.length > 0 ? lanAddresses() : []`.
- Calls `(await Promise.all(ports.map((port) => servedAt(root, port, addresses)))).filter((serve…` (as `found`).
- Calls `found.find((served) => served.network.length > 0)` (as `shared`).
- Computes `app` as `found.find((served) => served.network.length === 0 && (shared === undefined || serv…`.
- Computes `served` as `shared ?? app`.
- Computes `hasCli` as `packageScripts(root).cli !== undefined`.
- Calls `detectProjectNative(root, served?.dir)` (as `native`).
- Computes `commands` as `undefined`.
- **If** `native` is present:
  - Computes `appRel` as `native.relDir`.
  - Computes `isDefaultOrRoot` as `appRel === "." || appRel === DEFAULT_APP`.
  - Computes `appFlag` as `isDefaultOrRoot ? "" : ` --app ${shellWord(appRel)}``.
  - **If** `native.mode` is "capacitor":
    - Computes `chosen` as `appRel === DEFAULT_APP ? "" : (appRel === "." && !hasCli ? "" : ` --app ${shellWord…`.
    - Computes `simulated` as `shared?.reusePort === undefined ? ` --host 127.0.0.1${chosen}` : `${chosen} --port …`.
    - Computes `base` as `hasCli ? "pnpm cli device" : "vibestack device"`.
    - Updates `commands = [ ...(hasCli && shared === undefined ? [{ device: "phone" a…`.
  - **Otherwise:**
    - **If** `native.mode` is "tauri":
      - Computes `base` as `hasCli ? "pnpm cli device" : "vibestack device"`.
      - Updates `commands = [ ...(platform === "darwin" ? [{ device: "ios" as const, co…`.
    - **Otherwise:**
      - Updates `commands = [ ...(platform === "darwin" ? [{ device: "ios" as const, co…`.
- **Otherwise:**
  - **If** `hasCli` is missing or false:
    - Computes `hasWebServer` as `served !== undefined || Boolean(studioDev) || Boolean(exploreCommand)`.
    - **If** `hasWebServer` is missing or false:
      - Updates `commands = []`.
    - **Otherwise:**
      - Computes `portFlag` as `shared?.reusePort !== undefined ? ` --port ${String(shared.reusePort)}` : ""`.
      - Updates `commands = [ ...(shared === undefined ? [{ device: "phone" as const, c…`.
  - **Otherwise:**
    - Computes `named` as `served === undefined ? (fs.existsSync(path.join(root, DEFAULT_APP, "package.json"))…`.
    - Computes `chosen` as `named === undefined || named === DEFAULT_APP ? "" : ` --app ${shellWord(named)}``.
    - Computes `simulated` as `shared?.reusePort === undefined ? ` --host 127.0.0.1${chosen}` : `${chosen} --port …`.
    - Updates `commands = named === undefined ? [] : [ ...(shared === undefined ? [{ …`.
- Computes `[first, ...more]` as `shared?.network ?? []`.
- Returns `{ ...(app?.local === undefined ? {} : { local: app.local }), ...(first === undefined ? {}…`.

*Source: [device.ts:207–285](../../../../packages/studio/src/device.ts#L207-L285)*
