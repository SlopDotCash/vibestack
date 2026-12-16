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

*Takes `text` (`string`); returns `QrCode`.*

Calls `encode(text, { border: 2 })`, then returns `{ size, modules: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${String(x)…`.

*Source: [device.ts:28–31](../../../../packages/studio/src/device.ts#L28-L31)*

### `parseCommandPort(command)`

*Takes `command` (`string | undefined`); returns `number | undefined`.*

- Returns nothing (`undefined`) if the command is missing.
- Calls `/(?:^|\s)(?:--port|-p)(?:\s+|=)(\d+)\b/.exec(command)`.
- Returns nothing (`undefined`) if the match is missing.
- Parses `match[1]` as a number.
- Returns whether `Number.isInteger(port)` and the port exceeds 0 and the port is at most `65535 ? port : undefined`.

*Source: [device.ts:43–49](../../../../packages/studio/src/device.ts#L43-L49)*

### `shellWord(word)`

*Takes `word` (`string`); returns `string`.*

Returns `/^[\w./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:51](../../../../packages/studio/src/device.ts#L51)*

### `realDir(dir)`

*Takes `dir` (`string`).*

- Tries to delegates to `fs.realpathSync(dir)`; if that fails, returns nothing (`undefined`).

*Source: [device.ts:52](../../../../packages/studio/src/device.ts#L52)*

### `inside(root, dir)`

*Takes `root` (`string`) and `dir` (`string`); returns `boolean`.*

Calls `path.relative(root, dir)`, then returns !path.isAbsolute(relative) && relative.split(path.sep)[0] !== "..

*Source: [device.ts:53](../../../../packages/studio/src/device.ts#L53)*

### `servedAt(root, port, addresses)`

*Takes `root` (`string`), `port` (`number`), and `addresses` (`readonly string[]`); asynchronously returns `Promise<Served | undefined>`.*

- Calls `(await Promise.all(addresses.map(async (host) => (await accepts(host, port)) ? [host] :…`.
- Sets the reachable to `["localhost", ...reachableLan]`.
- Walks through each protocol in `["http", "https"]`:
  - Sets the at to `(host: string) => `${protocol}://${host}:${String(port)}/``.
  - Sets the folder at to `async (host: string) => { const answered = await appDirAt(at(host)); const parsed =…`.
  - Calls `(await Promise.all(reachable.map(async (host) => { const dir = await folderAt(host); re…`.
  - Sets the first to the first item in the endpoints.
  - When the first is present:
    - Sets `{ dir }` to the first.
    - Sets the local to `at(first.host)` when the first's host is "localhost", otherwise nothing (`undefined`).
    - Calls `endpoints.filter((endpoint) => endpoint.dir === dir && endpoint.host !== "localhost").m…`.
    - Sets the reuse to whether the protocol is "http" and the local is present and the first item in the addresses is not undefined and `network…`.
    - Returns whether `{ dir, ...(local` is `undefined ? {} : { local }), network, ...(reuse ? { reusePort: port …`.
- Returns nothing (`undefined`).

*Source: [device.ts:55–78](../../../../packages/studio/src/device.ts#L55-L78)*

### `portOfUrl(raw)`

*Takes `raw` (`string`); returns `number | undefined`.*

- Tries the following:
  - Sets the parsed to `new URL(raw)`.
  - When `parsed.port`:
    - Parses the parsed's port as a number.
    - Returns whether `Number.isInteger(port)` and the port exceeds 0 and the port is below `65536 ? port : undefined`.
  - Returns whether `parsed.protocol === "https:" ? 443 : parsed.protocol === "http:" ? 80 : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device.ts:80–91](../../../../packages/studio/src/device.ts#L80-L91)*

### `detectProjectNative(root, servedDir?)`

*Takes `root` (`string`) and optional `servedDir` (`string`); returns `{ mode: Exclude<NativeMode, "web">; relDir: string; } | undefined`.*

- Sets the candidates to an empty list.
- Sets the add to `(dir: string) => { const abs = realDir(dir); if (abs !== undefined && inside(root, …`.
- If the served directory exists, calls `add(servedDir)`.
- Calls `add(root)`.
- Calls `add(path.join(root, DEFAULT_APP))`.
- Tries the following:
  - Walks through each direction in `Object.values(loadConfig(root).spec.owners)`:
    - Calls `add(path.join(root, rel))`.
  On failure: handles it with ``.
- Calls `path.join(root, "apps")`.
- When `fs.existsSync(appsDir)`:
  - Tries the following:
    - Walks through each entry in `fs.readdirSync(appsDir, { withFileTypes: true }).sort((a, b…`:
      - If `entry.isDirectory()`, calls `add(path.join(appsDir, entry.name))`.
    On failure: handles it with ``.
- Walks through each directory in the candidates:
  - Calls `detectNativeMode(dir)`.
  - When the mode is not "web":
    - Sets the direction to path.relative(root, dir).split(path.sep).join("/") || "..
    - Returns `{ mode, relDir: rel }`.
- Returns nothing (`undefined`).

*Source: [device.ts:93–121](../../../../packages/studio/src/device.ts#L93-L121)*

### `dirHasVite(dir)`

*Takes `dir` (`string`); returns `boolean`.*

- Returns true if `VITE_CONFIG_FILES.some((f) => fs.existsSync(path.join(dir, f)))`.
- Calls `packageScripts(dir)`.
- Returns true if the scripts' CLI is present or `scripts.dev?.includes("vite")` is true.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))`.
  - Delegates to `["vite", "vibelang-vite", "react"].some((dep) => raw.dependencies?.[dep] !== undefined …`.
  On failure:
    - Returns false.

*Source: [device.ts:125–135](../../../../packages/studio/src/device.ts#L125-L135)*

### `candidatePortsFor(project, started?)`

Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.

*Takes `project` (`string`) and optional `started` (`string`); returns `number[]`.*

- Sets the root to `realDir(project) ?? project`.
- Sets the studio dev to nothing (`undefined`).
- Sets the explore command to nothing (`undefined`).
- Sets the explore URL to nothing (`undefined`).
- Sets the langs to whether `new Set<string>()`.
- Sets the owner dirs to an empty list.
- Tries the following:
  - Calls `loadConfig(root)`.
  - Updates the studio dev to the config's studio dev.
  - Updates the explore command to `config.explore?.command`.
  - Updates the explore URL to `config.explore?.url`.
  - Calls `Object.values(config.spec.ownerConfigs)`.
  - When the owner configs is non-empty:
    - Walks through each owner in the owner configs:
      - Walks through each t in its targets:
        - Adds the t to the langs.
      - Appends `owner.dir ? path.join(root, owner.dir) : root` to the owner dirs.
  - Otherwise:
    - If `fs.existsSync(path.join(root, "vibestack.json"))`, adds the config's defaults language to the langs.
  On failure: handles it with ``.
- Sets the started port to nothing (`undefined`) when the started is missing, otherwise `portOfUrl(started)`.
- Sets the configured port to `parseCommandPort(studioDev) ?? parseCommandPort(exploreCommand) ?? (exploreUrl ? po…`.
- Returns whether `[...new Set([ ...(startedPort` is not `undefined ? [startedPort] : []), configuredPort, ])]` if the configured port is present.
- Sets the has node to whether `fs.existsSync(path.join(root, "package.json"))` or `fs.existsSync(path.join(root, "pn…`.
- Sets the has python to whether `fs.existsSync(path.join(root, "pyproject.toml"))` or the langs already contains "python".
- Calls `fs.existsSync(path.join(root, "Anchor.toml"))`.
- Sets the has rust to whether `fs.existsSync(path.join(root, "Cargo.toml"))` and the has anchor is missing or the langs already contains "rust".
- Sets the ports to an empty list.
- If the started port is present, appends the started port to the ports.
- When the has node exists:
  - Sets the app dirs to `[root, path.join(root, DEFAULT_APP), ...ownerDirs]`.
  - Calls `path.join(root, "apps")`.
  - When `fs.existsSync(appsDir)`:
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(appsDir, { withFileTypes: true })`:
        - If `entry.isDirectory()`, appends `path.join(appsDir, entry.name)` to the app dirs.
      On failure: handles it with ``.
  - Calls `appDirs.some((dir) => dirHasVite(dir))`.
  - When the is vite exists:
    - Appends `...Array.from({ length: VITE_PORTS_TRIED }, (_, offset) => …` to the ports.
  - Otherwise:
    - Appends `...API_DEFAULT_PORTS` to the ports.
- If the has python exists, appends `...PYTHON_DEFAULT_PORTS` to the ports.
- If the has rust exists, appends `...API_DEFAULT_PORTS` to the ports.
- Returns `[...new Set(ports)]`.

*Source: [device.ts:138–204](../../../../packages/studio/src/device.ts#L138-L204)*

### `deviceView(project, started?, options?)`

Where an app of `project` answers, on ecosystem-scoped ports or at `started`, the address of the app Studio runs.

*Takes `project` (`string`), optional `started` (`string`), and optional `options` (`{ platform?: NodeJS.Platform }`); asynchronously returns `Promise<DeviceView>`.*

- Sets the root to `realDir(project) ?? project`.
- Sets the platform to `options?.platform ?? process.platform`.
- Sets the studio dev to nothing (`undefined`).
- Sets the explore command to nothing (`undefined`).
- Tries the following:
  - Calls `loadConfig(root)`.
  - Updates the studio dev to the config's studio dev.
  - Updates the explore command to `config.explore?.command`.
  On failure: handles it with ``.
- Calls `candidatePortsFor(root, started)` (Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.).
- Sets the addresses to `lanAddresses()` when the ports is non-empty, otherwise an empty list.
- Calls `(await Promise.all(ports.map((port) => servedAt(root, port, addresses)))).filter((serve…`.
- Finds the entry in the found where its network is non-empty.
- Sets the app to `found.find((served) => served.network.length === 0 && (shared === undefined || serv…`.
- Sets the served to `shared ?? app`.
- Sets the has CLI to whether `packageScripts(root).cli` is not undefined.
- Calls `detectProjectNative(root, served?.dir)`.
- Sets the commands to nothing (`undefined`).
- When the native is present:
  - Sets the app direction to the native's direction directory.
  - Sets the is default or root to whether the app direction is "." or the app direction is the default app (`DEFAULT_APP`).
  - Sets the app flag to "" when the is default or root exists, otherwise `` --app ${shellWord(appRel)}``.
  - When the native's mode is "capacitor":
    - Sets the chosen to "" when the app direction is the default app (`DEFAULT_APP`), otherwise whether `(appRel === "." && !hasCli ? "" : ` --app ${shellWord…`.
    - Sets the simulated to `` --host 127.0.0.1${chosen}`` when the shared's reuse port is undefined, otherwise ``${chosen} --port …`.
    - Sets the base to "pnpm cli device" when the has CLI exists, otherwise "vibestack device".
    - Updates the commands to whether `[ ...(hasCli && shared` is `undefined ? [{ device: "phone" a…`.
  - Otherwise:
    - When the native's mode is "tauri":
      - Sets the base to "pnpm cli device" when the has CLI exists, otherwise "vibestack device".
      - Updates the commands to whether `[ ...(platform` is `"darwin" ? [{ device: "ios" as const, co…`.
    - Otherwise:
      - Updates the commands to whether `[ ...(platform` is `"darwin" ? [{ device: "ios" as const, co…`.
- Otherwise:
  - When the has CLI is missing:
    - Sets the has web server to whether the served is present or `Boolean(studioDev)` or `Boolean(exploreCommand)`.
    - When the has web server is missing:
      - Updates the commands to an empty list.
    - Otherwise:
      - Sets the port flag to `` --port ${String(shared.reusePort)}`` when the shared's reuse port is not undefined, otherwise "".
      - Updates the commands to whether `[ ...(shared` is `undefined ? [{ device: "phone" as const, c…`.
  - Otherwise:
    - Sets the named to whether the served is `undefined ? (fs.existsSync(path.join(root, DEFAULT_APP, "package.json"))…`.
    - Sets the chosen to "" when the named is missing or the named is the default app (`DEFAULT_APP`), otherwise `` --app ${shellWord(named)}``.
    - Sets the simulated to `` --host 127.0.0.1${chosen}`` when the shared's reuse port is undefined, otherwise ``${chosen} --port …`.
    - Updates the commands to whether `named === undefined ? [] : [ ...(shared === undefined ? [{ …`.
- Sets `[first, ...more]` to `shared?.network ?? []`.
- Returns whether `{ ...(app?.local === undefined ? {} : { local: app.local }), ...(first === undefined ? {}…`.

*Source: [device.ts:207–285](../../../../packages/studio/src/device.ts#L207-L285)*
