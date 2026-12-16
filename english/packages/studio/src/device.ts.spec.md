# device.ts

*Source: [packages/studio/src/device.ts](../../../../packages/studio/src/device.ts) · TypeScript · rev `dfafb07a04f5`*

## Overview

```mermaid
flowchart LR
    detectProjectNative["detectProjectNative"]
    realDir["realDir"]
    candidatePortsFor["candidatePortsFor"]
    dirHasVite["dirHasVite"]
    deviceView["deviceView"]
    servedAt["servedAt"]
    detectProjectNative --> realDir
    candidatePortsFor --> dirHasVite
    deviceView --> candidatePortsFor
    deviceView --> servedAt
    deviceView --> detectProjectNative
```

## Data Shapes & Contracts

### `DeviceCommand` *(Data Shape)* · [device.ts:12](../../../../packages/studio/src/device.ts#L12)

A device the app can be opened on, and the project's command that opens it there.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **device** | "phone", "ios", or "android" | required, read-only |
| **command** | text | required, read-only |

### `DeviceView` *(Data Shape)* · [device.ts:15–22](../../../../packages/studio/src/device.ts#L15-L22)

Where a phone, simulator or emulator opens the project's app, as Studio found it answering.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **local** | text | optional, read-only |
| **network** | `{ readonly urls: NonEmpty<string>; readonly warning: string; readonly q…` | optional, read-only |
| **commands** | list of `DeviceCommand` | required, read-only |

### `QrCode` *(Data Shape)* · [device.ts:25](../../../../packages/studio/src/device.ts#L25)

The first network address as a QR code: its width in modules, and an SVG path that draws its dark ones.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **size** | number | required, read-only |
| **modules** | text | required, read-only |

### `Served` *(Data Shape)* · [device.ts:35](../../../../packages/studio/src/device.ts#L35)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dir** | text | required, read-only |
| **local** | text | optional, read-only |
| **network** | list of text | required, read-only |
| **reusePort** | number | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`NonEmpty`** | type | `[T, ...T[]]` | [device.ts:9](../../../../packages/studio/src/device.ts#L9) |

## Behavior

### `qrCodeOf(text)`

`text` as a QR code with a two-module border.

*Takes `text` (text); returns `QrCode`.*

Calls `encode(text, { border: 2 })`, then returns `{ size, modules: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${String(x)…`.

*Source: [device.ts:28–31](../../../../packages/studio/src/device.ts#L28-L31)*

### `parseCommandPort(command)`

*Takes `command` (optional text); returns optional number.*

- Returns nothing (`undefined`) if the command is missing.
- Calls `/(?:^|\s)(?:--port|-p)(?:\s+|=)(\d+)\b/.exec(command)`.
- Returns nothing (`undefined`) if the match is missing.
- Parses `match[1]` as a number.
- Returns whether the port is an integer and the port exceeds 0 and the port is at most `65535 ? port : undefined`.

*Source: [device.ts:43–49](../../../../packages/studio/src/device.ts#L43-L49)*

### `shellWord(word)`

*Takes `word` (text); returns text.*

Returns `/^[\w./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'``.

*Source: [device.ts:51](../../../../packages/studio/src/device.ts#L51)*

### `realDir(dir)`

*Takes `dir` (text).*

- Tries to delegates to `fs.realpathSync(dir)`; if that fails, returns nothing (`undefined`).

*Source: [device.ts:52](../../../../packages/studio/src/device.ts#L52)*

### `inside(root, dir)`

*Takes `root` (text) and `dir` (text); returns yes/no flag.*

Computes relative path from `root` to `dir`, then returns !path.isAbsolute(relative) && relative.split(path.sep)[0] !== "..

*Source: [device.ts:53](../../../../packages/studio/src/device.ts#L53)*

### `servedAt(root, port, addresses)`

*Takes `root` (text), `port` (number), and `addresses` (list of text); asynchronously returns optional `Served`.*

- Calls `(await Promise.all(addresses.map(async (host) => (await accepts(host, port)) ? [host] :…`.
- Sets the reachable to `["localhost", ...reachableLan]`.
- Walks through each protocol in `["http", "https"]`:
  - Helper **`at(host)`** — Returns ``${protocol}://${host}:${String(port)}/``.
  - Helper **`folderAt(host)`:**
    - Awaits `appDirAt(at(host))`.
    - Sets the parsed to nothing (`undefined`) when the answered is missing, otherwise `parseAppDirResponse(answered)`.
    - Returns whether the parsed is `undefined ? undefined : realDir(parsed.root)`.
  - Calls `(await Promise.all(reachable.map(async (host) => { const dir = await folderAt(host); re…`.
  - Sets the first to the first item in the endpoints.
  - When the first is present:
    - Sets `{ dir }` to the first.
    - Sets the local to `at(first.host)` when the first's host is "localhost", otherwise nothing (`undefined`).
    - Transforms each item of `endpoints.filter((endpoint) => endpoint.dir === dir && endpoint.host !== "localhost")`.
    - Sets the reuse to whether the protocol is "http" and the local is present and the first item in the addresses is not undefined and `network…`.
    - Returns an object containing `dir`, `local`, `network`, and `reusePort`.
- Returns nothing (`undefined`).

*Source: [device.ts:55–78](../../../../packages/studio/src/device.ts#L55-L78)*

### `portOfUrl(raw)`

*Takes `raw` (text); returns optional number.*

- Tries the following:
  - Sets the parsed to `new URL(raw)`.
  - When `parsed.port`:
    - Parses the parsed's port as a number.
    - Returns whether the port is an integer and the port exceeds 0 and the port is below `65536 ? port : undefined`.
  - Returns whether `parsed.protocol === "https:" ? 443 : parsed.protocol === "http:" ? 80 : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [device.ts:80–91](../../../../packages/studio/src/device.ts#L80-L91)*

### `detectProjectNative(root, servedDir?)`

*Takes `root` (text) and optional `servedDir` (text); returns optional `{ mode: Exclude<NativeMode, "web">; relDir: string; }`.*

```mermaid
flowchart TD
    s1(["detectProjectNative"])
    s2["Set candidates"]
    s1 --> s2
    s3["Set add(dir)"]
    s2 --> s3
    s4{"the served directory exists?"}
    s3 --> s4
    s5["add(servedDir)"]
    s4 -- "Yes" --> s5
    s6["add(root)"]
    s4 --> s6
    s7["add(path.join(root, DEFAULT_APP))"]
    s6 --> s7
    s8["Protected scope + error handlers"]
    s7 --> s8
    s9["Builds path from root / apps"]
    s8 --> s9
    s10{"fs.existsSync(appsDir)?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["For each dir in candidates"]
    s10 --> s12
    s13(["Return undefined"])
    s12 --> s13
```

- Sets the candidates to an empty list.
- Helper **`add(dir)`** — Calls `realDir(dir)`, then if the abs is present and `inside(root, abs)` and `!candidates.includes(abs)`, appends the abs to the candidates.
- If the served directory exists, calls `add(servedDir)`.
- Calls `add(root)`.
- Calls `add(path.join(root, DEFAULT_APP))`.
- Tries the following:
  - Walks through each direction in `Object.values(loadConfig(root).spec.owners)`:
    - Calls `add(path.join(root, rel))`.
  On failure: handles it with ``.
- Builds a temporary path alongside the destination.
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

*Takes `dir` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["dirHasVite"])
    s2{"VITE_CONFIG_FILES.some((f) = fs.existsSync(…?"}
    s1 --> s2
    s3["Return true"]
    s2 -- "Yes" --> s3
    s4["packageScripts(dir)"]
    s2 --> s4
    s5{"the scripts' CLI is present or scripts.dev?…?"}
    s4 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Returns true if `VITE_CONFIG_FILES.some((f) => fs.existsSync(path.join(dir, f)))`.
- Calls `packageScripts(dir)`.
- Returns true if the scripts' CLI is present or `scripts.dev?.includes("vite")` is true.
- Tries the following:
  - Parses `fs.readFileSync(path.join(dir, "package.json"), "utf8")` as JSON.
  - Checks whether any item in `["vite", "vibelang-vite", "react"]` satisfies `raw.dependencies?.[dep]` is not undefined or `raw.devDe…`.
  On failure:
    - Returns false.

*Source: [device.ts:125–135](../../../../packages/studio/src/device.ts#L125-L135)*

### `candidatePortsFor(project, started?)`

Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.

*Takes `project` (text) and optional `started` (text); returns list of number.*

- Sets the root to `realDir(project)` (falling back to the project).
- Sets the studio dev to nothing (`undefined`).
- Sets the explore command to nothing (`undefined`).
- Sets the explore URL to nothing (`undefined`).
- Sets the langs to `new Set<string>()`.
- Sets the owner dirs to an empty list.
- Tries the following:
  - Calls `loadConfig(root)`.
  - Updates the studio dev to the config's studio dev.
  - Updates the explore command to `config.explore?.command`.
  - Updates the explore URL to `config.explore?.url`.
  - Lists the values of `config.spec.ownerConfigs`.
  - When the owner configs is non-empty:
    - Walks through each owner in the owner configs:
      - Walks through each `t` in its targets:
        - Adds `t` to the langs.
      - Appends `owner.dir ? path.join(root, owner.dir) : root` to the owner dirs.
  - Otherwise:
    - If `fs.existsSync(path.join(root, "vibestack.json"))`, adds the config's defaults language to the langs.
  On failure: handles it with ``.
- Sets the started port to nothing (`undefined`) when the started is missing, otherwise `portOfUrl(started)`.
- Sets the configured port to `parseCommandPort(studioDev) ?? parseCommandPort(exploreCommand) ?? (exploreUrl ? po…`.
- Returns `[...new Set([ ...(startedPort !== undefined ? [startedPort] : []), configuredPort, ])]` if the configured port is present.
- Sets the has node to whether `fs.existsSync(path.join(root, "package.json"))` or `fs.existsSync(path.join(root, "pn…`.
- Sets the has python to whether `fs.existsSync(path.join(root, "pyproject.toml"))` or the langs already contains "python".
- Checks whether `path.join(root, "Anchor.toml")` exists.
- Sets the has rust to whether `fs.existsSync(path.join(root, "Cargo.toml"))` and the has anchor is missing or the langs already contains "rust".
- Sets the ports to an empty list.
- If the started port is present, appends the started port to the ports.
- When the has node exists:
  - Sets the app dirs to `[root, path.join(root, DEFAULT_APP), ...ownerDirs]`.
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(appsDir)`:
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(appsDir, { withFileTypes: true })`:
        - If `entry.isDirectory()`, appends `path.join(appsDir, entry.name)` to the app dirs.
      On failure: handles it with ``.
  - Checks whether any item in the app dirs satisfies `dirHasVite(dir)`.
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

*Takes `project` (text), optional `started` (text), and optional `options` (`{ platform?: NodeJS.Platform }`); asynchronously returns `DeviceView`.*

```mermaid
flowchart TD
    s1(["deviceView"])
    s2["Set root"]
    s1 --> s2
    s3["Set platform"]
    s2 --> s3
    s4["Set studio dev"]
    s3 --> s4
    s5["Set explore command"]
    s4 --> s5
    s6["Protected scope + error handlers"]
    s5 --> s6
    s7["candidatePortsFor(root, started)"]
    s6 --> s7
    s8["Set addresses"]
    s7 --> s8
    s9["Filters (await Promise.all(ports.map((port) =…"]
    s8 --> s9
    s10["Finds the matching item in found ((served) = …"]
    s9 --> s10
    s11["Set app"]
    s10 --> s11
    s12["Set served"]
    s11 --> s12
    s13["Set has CLI"]
    s12 --> s13
    s14["detectProjectNative(root, served?.dir)"]
    s13 --> s14
    s15["Set commands"]
    s14 --> s15
    s16{"the native is present?"}
    s15 --> s16
    s17["Handle branch"]
    s16 -- "Yes" --> s17
    s18["Set [first, ...more]"]
    s16 --> s18
    s19(["Return { ...(app?.local === undefined ? {}…"])
    s18 --> s19
```

- Sets the root to `realDir(project)` (falling back to the project).
- Sets the platform to `options?.platform` (falling back to the process' platform).
- Sets the studio dev to nothing (`undefined`).
- Sets the explore command to nothing (`undefined`).
- Tries the following:
  - Calls `loadConfig(root)`.
  - Updates the studio dev to the config's studio dev.
  - Updates the explore command to `config.explore?.command`.
  On failure: handles it with ``.
- Calls `candidatePortsFor(root, started)` (Ports relevant to `project` for device preview probing, scoped by configured command or active ecosystem.).
- Sets the addresses to `lanAddresses()` when the ports is non-empty, otherwise an empty list.
- Filters `(await Promise.all(ports.map((port) => servedAt(root, port, addresses))))` to items where the served is present.
- Finds the entry in the found where its network is non-empty.
- Sets the app to `found.find((served) => served.network.length === 0 && (shared === undefined || serv…`.
- Sets the served to the shared (falling back to the app).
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
    - Updates the commands to `[ ...(hasCli && shared === undefined ? [{ device: "phone" a…`.
  - Otherwise:
    - When the native's mode is "tauri":
      - Sets the base to "pnpm cli device" when the has CLI exists, otherwise "vibestack device".
      - Updates the commands to `[ ...(platform === "darwin" ? [{ device: "ios" as const, co…`.
    - Otherwise:
      - Updates the commands to `[ ...(platform === "darwin" ? [{ device: "ios" as const, co…`.
- Otherwise:
  - When the has CLI is missing:
    - Sets the has web server to whether the served is present or `Boolean(studioDev)` or `Boolean(exploreCommand)`.
    - When the has web server is missing:
      - Updates the commands to an empty list.
    - Otherwise:
      - Sets the port flag to `` --port ${String(shared.reusePort)}`` when the shared's reuse port is not undefined, otherwise "".
      - Updates the commands to `[ ...(shared === undefined ? [{ device: "phone" as const, c…`.
  - Otherwise:
    - Sets the named to whether the served is `undefined ? (fs.existsSync(path.join(root, DEFAULT_APP, "package.json"))…`.
    - Sets the chosen to "" when the named is missing or the named is the default app (`DEFAULT_APP`), otherwise `` --app ${shellWord(named)}``.
    - Sets the simulated to `` --host 127.0.0.1${chosen}`` when the shared's reuse port is undefined, otherwise ``${chosen} --port …`.
    - Updates the commands to whether `named === undefined ? [] : [ ...(shared === undefined ? [{ …`.
- Sets `[first, ...more]` to `shared?.network` (falling back to an empty list).
- Returns `{ ...(app?.local === undefined ? {} : { local: app.local }), ...(first === undefined ? {}…`.

*Source: [device.ts:207–285](../../../../packages/studio/src/device.ts#L207-L285)*
