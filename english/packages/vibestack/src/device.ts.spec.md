# device.ts

*Source: [packages/vibestack/src/device.ts](../../../../packages/vibestack/src/device.ts) · TypeScript · rev `8dfc9e31bef2`*

## Data Shapes & Contracts

### `AppDirInfo` *(Data Shape)* · [device.ts:41–45](../../../../packages/vibestack/src/device.ts#L41-L45)

Parsed response from `/__vibestack/app-dir` (plain root path or JSON metadata).

| Field | Type | Notes |
| :--- | :--- | :--- |
| **root** | text | required, read-only |
| **name** | text | optional, read-only |
| **lang** | text | optional, read-only |

## Behavior

### `APP_DIR_PATH`

Where an app's development server answers with the folder it serves, so a tool tells it from another server.

*Returns `"__vibestack/app-dir"`.*

Sets the app directory path (`APP_DIR_PATH`) to "__vibestack/app-dir".

*Source: [device.ts:9](../../../../packages/vibestack/src/device.ts#L9)*

### `lanAddresses()`

This computer's IPv4 addresses on its networks, Wi-Fi first and virtual interfaces last.

*Returns list of text.*

Extracts each item's address from `Object.entries(os.networkInterfaces())
    .flatMap(([name, entries]) => (entries ?? []).map((entry) => ({ ...entry, wifi: name === WIFI_INTERFACE, virtual: VIRTUAL_INTERFACE.test(name) || entry.address.startsWith("169.254.") })))
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .sort((a, b) => Number(a.virtual) - Number(b.virtual) || Number(b.wifi) - Number(a.wifi))`.

*Source: [device.ts:18–24](../../../../packages/vibestack/src/device.ts#L18-L24)*

### `accepts(host, port)`

Whether a server accepts a connection at `host` and `port`.

*Takes `host` (text) and `port` (number); asynchronously returns yes/no flag.*

Returns `new Promise((resolve) => { const socket = net.connect({ host, port, timeout: TCP_PROBE_MS…`.

*Source: [device.ts:27–38](../../../../packages/vibestack/src/device.ts#L27-L38)*

### `parseAppDirResponse(raw)`

Parse a `/__vibestack/app-dir` body, accepting either a plain-text root path or JSON `{ root, name?, lang? }`.

*Takes `raw` (text); returns optional `AppDirInfo`.*

```mermaid
flowchart TD
    s1(["parseAppDirResponse"])
    s2["Trims whitespace from raw"]
    s1 --> s2
    s3{"the trimmed is missing?"}
    s2 --> s3
    s4["Return undefined"]
    s3 -- "Yes" --> s4
    s5{"the trimmed starts with {?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7(["Return { root: trimmed }"])
    s5 --> s7
```

- Trims whitespace from `raw`.
- Returns nothing (`undefined`) if the trimmed is missing.
- When the trimmed starts with "{":
  - Tries the following:
    - Parses `trimmed` as JSON.
    - Returns `{ root: parsed.root.trim(), ...(typeof parsed.name === "string" && parsed.name.trim() ? {…` when the parsed's root is a string and `parsed.root.trim()`, otherwise returns nothing (`undefined`).
    On failure:
      - Returns nothing (`undefined`).
- Returns `{ root: trimmed }`.

*Source: [device.ts:48–67](../../../../packages/vibestack/src/device.ts#L48-L67)*

### `appDirAt(baseUrl)`

The folder the development server at `baseUrl` serves, when it is an app's that `answerAppDir` answers for.

*Takes `baseUrl` (text); asynchronously returns optional text.*

Sets the URL to `new URL(APP_DIR_PATH, baseUrl)`, then returns `new Promise((resolve) => { const read = (response: http.IncomingMessage) => { if (respons…`.

*Source: [device.ts:70–104](../../../../packages/vibestack/src/device.ts#L70-L104)*

### `namesAnAddress(host)`

*Takes `host` (optional text); returns yes/no flag.*

Sets the name to URL.parse(`http://${host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1") ?? ", then returns whether the name is "localhost" or `net.isIP(name)` is not 0.

*Source: [device.ts:106–109](../../../../packages/vibestack/src/device.ts#L106-L109)*

### `fromThisComputer(address)`

*Takes `address` (optional text); returns yes/no flag.*

Calls `(address ?? "").replace(/^::ffff:/, "")`, then returns whether the own is "::1" or the own starts with "127." or `Object.values(os.networkInterfaces()).some((en…`.

*Source: [device.ts:111–114](../../../../packages/vibestack/src/device.ts#L111-L114)*

### `askedByABrowser(req)`

*Takes `req` (`http.IncomingMessage`); returns yes/no flag.*

Sets the site to `req.headers["sec-fetch-site"]`, then returns whether the `origin` header is present or the site is set and the site is not "none".

*Source: [device.ts:116–119](../../../../packages/vibestack/src/device.ts#L116-L119)*

### `answerAppDir()`

A development server's answer at `APP_DIR_PATH`, under its base or at its root: the folder it serves. Only a program on this computer that names the server by an address or `localhost` is answered: never another computer, never a page, which sends its origin, and never a page on another site that points its own name at this computer.

*Returns `Plugin`.*

- **`configureServer(server)`:**
  - Calls `fs.realpathSync(server.config.root)`.
  - Sets the paths to `new Set([`/${APP_DIR_PATH}`, `${server.config.base}${APP_DIR_PATH}`])`.
  - Calls `server.middlewares.use((req, res, next) => { if (!paths.has(req.url ?? "")) return next…`.

*Source: [device.ts:126–140](../../../../packages/vibestack/src/device.ts#L126-L140)*
