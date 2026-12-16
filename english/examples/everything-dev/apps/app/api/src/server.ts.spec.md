# server.ts

*Source: [examples/everything-dev/apps/app/api/src/server.ts](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts) · TypeScript · rev `ae42916d9f08`*

## Data Shapes & Contracts

### `CounterServerOptions` *(Data Shape)* · [server.ts:25–31](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L25-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **port** | number | optional, read-only |
| **host** | text | optional, read-only |
| **store** | `PluginStateStore` | optional, read-only |
| **uiDistDir** | text | optional, read-only |
| **webhookBaseUrl** | text | optional, read-only |

### `RunningCounterServer` *(Data Shape)* · [server.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L33-L37)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | required, read-only |
| **port** | number | required, read-only |
| **close** | function returning async completion | required, read-only |

## Behavior

### `CONTENT_TYPES`

| Key | Value |
| :--- | :--- |
| `.html` | "text/html; charset=utf-8" |
| `.js` | "text/javascript; charset=utf-8" |
| `.css` | "text/css; charset=utf-8" |
| `.json` | "application/json; charset=utf-8" |
| `.svg` | "image/svg+xml" |
| `.png` | "image/png" |
| `.ico` | "image/x-icon" |

*Source: [server.ts:15–23](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L15-L23)*

### `authFromHeaders(req)`

*Takes `req` (`IncomingMessage`); returns `PluginAuthContext`.*

Sets the role header to `req.headers["x-demo-role"]`, sets the raw role to the first item in the role header when the role header is an array, otherwise the role header, returns an object containing `session`, `user`, `id`, and `activeOrganizationRole` if the raw role is "admin" or the raw role is "owner", and returns an object containing `session`, `user`, `id`, and `activeOrganizationRole` when the raw role is "member", otherwise returns `{ session: null }`.

*Source: [server.ts:39–49](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L39-L49)*

### `readJsonBody(req)`

*Takes `req` (`IncomingMessage`); asynchronously returns any value.*

Returns `new Promise((resolve, reject) => { const chunks: Buffer[] = []; let size = 0; req.on("dat…`.

*Source: [server.ts:51–78](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L51-L78)*

### `sendJson(res, status, body)`

*Takes `res` (`ServerResponse`), `status` (number), and `body`.*

Serializes `body` to JSON, calls `res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-len…`, and calls `res.end(payload)`.

*Source: [server.ts:80–87](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L80-L87)*

### `describeRefusal(error)`

*Takes `error`; returns `{ readonly code: string; readonly message: string; }`.*

```mermaid
flowchart TD
    s1(["describeRefusal"])
    s2{"error instanceof AuthorizationError?"}
    s1 --> s2
    s3["Return { code: error.code, message: error.m…"]
    s2 -- "Yes" --> s3
    s4{"error instanceof CounterRefusalError?"}
    s2 --> s4
    s5["Return { code: error.code, message: error.m…"]
    s4 -- "Yes" --> s5
    s6{"error instanceof StorageCorruptionError?"}
    s4 --> s6
    s7["Return { code: STORAGE_CORRUPTION, message:…"]
    s6 -- "Yes" --> s7
    s8{"error instanceof ORPCError?"}
    s6 --> s8
    s9["Return { code: String(error.code), message:…"]
    s8 -- "Yes" --> s9
    s10(["Return { code: REFUSED, message: error ins…"])
    s8 --> s10
```

Returns `{ code: error.code, message: error.message }` if `error instanceof AuthorizationError`, returns `{ code: error.code, message: error.message }` if `error instanceof CounterRefusalError`, returns an object containing `code` and `message` if `error instanceof StorageCorruptionError`, and returns an object containing `code` and `message` when `error instanceof ORPCError`, otherwise returns an object containing `code` and `message`.

*Source: [server.ts:89–103](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L89-L103)*

### `serveStaticUi(uiDistDir, pathname, res)`

*Takes `uiDistDir` (text), `pathname` (text), and `res` (`ServerResponse`); returns yes/no flag.*

- Sets the target to whether the pathname is "/" or the pathname is the counter's counter mount route or the pathname is ``${coun…`.
- Computes relative path from `uiDistDir` to `target`.
- Returns false if the direction starts with ".." or the direction is absolute.
- Returns false if `!fs.existsSync(target)` or `!fs.statSync(target).isFile()`.
- Calls `path.extname(target).toLowerCase()`.
- Sets the content type to CONTENT_TYPES[ext] ?? "application/octet-stream.
- Reads file `target`.
- Calls `res.writeHead(200, { "content-type": contentType, "content-length": String(data.length)…`.
- Calls `res.end(data)`.
- Returns true.

*Source: [server.ts:105–121](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L105-L121)*

### `isLocalAddress(address)`

*Takes `address` (optional text); returns yes/no flag.*

Calls `(address ?? "").replace(/^::ffff:/, "")`, returns true if the normalized is "::1" or the normalized starts with "127.", and checks whether any item in `Object.values(os.networkInterfaces())` satisfies `(entries ?? []).some((entry) => entry.address …`.

*Source: [server.ts:123–129](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L123-L129)*

### `isAllowedAppDirRequest(req)`

*Takes `req` (`IncomingMessage`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["isAllowedAppDirRequest"])
    s2{"the request's method is not GET?"}
    s1 --> s2
    s3["Return false"]
    s2 -- "Yes" --> s3
    s4{"the origin header is present?"}
    s2 --> s4
    s5["Return false"]
    s4 -- "Yes" --> s5
    s6["Set sec fetch"]
    s4 --> s6
    s7{"the sec fetch is set and the sec fetch is n…?"}
    s6 --> s7
    s8["Return false"]
    s7 -- "Yes" --> s8
    s9["Set host name"]
    s7 --> s9
    s10{"the host name is not localhost and net.isIP…?"}
    s9 --> s10
    s11["Return false"]
    s10 -- "Yes" --> s11
    s12["isLocalAddress(req.socket.remoteAddress)"]
    s10 --> s12
```

- Returns false if the request's method is not "GET".
- Returns false if the `origin` header is present.
- Sets the sec fetch to `req.headers["sec-fetch-site"]`.
- Returns false if the sec fetch is set and the sec fetch is not "none".
- Sets the host name to `URL.parse(`http://${req.headers.host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1")…`.
- Returns false if the host name is not "localhost" and `net.isIP(hostName)` is 0.
- Delegates to `isLocalAddress(req.socket.remoteAddress)`.

*Source: [server.ts:131–139](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L131-L139)*

### `startCounterServer(options?)`

*Takes optional `options` (`CounterServerOptions`); asynchronously returns `RunningCounterServer`.*

- Sets the owned store to nothing (`undefined`).
- Sets the store to nothing (`undefined`).
- When `options.store`:
  - Updates the store to the options' store.
- Otherwise:
  - Updates the owned store to `createPgliteStateStore()`.
  - Updates the store to the owned store.
- Calls `createCounterService({ store, webhook: options.webhookBaseUrl ? { baseUrl: options.webh…`.
- Resolves path from `path.dirname(fileURLToPath(import.meta.…` / `".."`.
- Resolves path from `apiRoot` / `"../ui/dist"`.
- Sets the UI dist directory to the options' UI dist directory (falling back to the default UI dist).
- Helper **`readCurrentState()`:**
  - Tries to delegates to `service.rpc.get({ session: null })`; if that fails, returns nothing (`undefined`).
- Calls `http.createServer((req, res) => { void (async () => { const parsed = new URL(req.url ??…`.
- Sets the host to options.host ?? "127.0.0.1.
- Sets the requested port to the options' port (falling back to 5173).
- Reads `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…`.
- Calls `server.address()`.
- Sets the actual port to the address' port when the address is an object and the address is set, otherwise the requested port.
- Sets the URL to ``http://${host}:${actualPort}``.
- **`close()`** — Reads `new Promise<void>((resolve, reject) => { server.close((err) => (err ? reject(err) :…`, then if the owned store exists, closes the owned store.

*Source: [server.ts:141–260](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L141-L260)*

### `parseHostArg(argv)`

*Takes `argv` (list of text); returns text.*

- Calls `argv.indexOf("--host")`.
- Sets the flag host to the next entry in the argv when a matching entry was found, otherwise nothing (`undefined`).
- Returns the flag host if the flag host exists.
- Trims whitespace from `process.env.HOST`.
- Returns envHost && envHost.length > 0 ? envHost : "127.0.0.1.

*Source: [server.ts:262–270](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L262-L270)*

### `parsePortArg(argv)`

*Takes `argv` (list of text); returns number.*

```mermaid
flowchart TD
    s1(["parsePortArg"])
    s2["argv.indexOf(--port)"]
    s1 --> s2
    s3{"a matching entry was found and the next ent…?"}
    s2 --> s3
    s4["Number(argv[flagIndex + 1])"]
    s3 -- "Yes" --> s4
    s5["Set environment port"]
    s3 --> s5
    s6{"the environment port is present?"}
    s5 --> s6
    s7["Number(envPort)"]
    s6 -- "Yes" --> s7
    s8(["Return 5173"])
    s6 --> s8
```

- Calls `argv.indexOf("--port")`.
- When a matching entry was found and the next entry in the argv is not undefined:
  - Parses the next entry in the argv as a number.
  - Returns the parsed if the parsed is an integer and the parsed is at least 0.
- Sets the environment port to the process's environment port.
- When the environment port is present:
  - Parses the environment port as a number.
  - Returns the parsed if the parsed is an integer and the parsed is at least 0.
- Returns 5173.

*Source: [server.ts:272–284](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L272-L284)*

### `(module top-level)`

- When the is entrypoint exists:
  - Calls `parseHostArg(process.argv.slice(2))`.
  - Calls `parsePortArg(process.argv.slice(2))`.
  - Awaits `startCounterServer({ host, port })`.
  - Sets the announce host to "127.0.0.1" when the host is "0.0.0.0", otherwise the host.
  - Calls `process.stdout.write(`Local: http://${announceHost}:${running.port}${counter.counterMou…`.
  - Helper **`shutdown()`** — Reads `void running.close().finally(() => process.exit(0))`.
  - Calls `process.on("SIGINT", shutdown)`.
  - Calls `process.on("SIGTERM", shutdown)`.

*Source: [server.ts:288–299](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L288-L299)*
