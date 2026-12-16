# server.ts

*Source: [examples/everything-dev/apps/app/api/src/server.ts](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts) · TypeScript · rev `ae42916d9f08`*

## Types & Contracts

- **`CounterServerOptions`** *(interface)* — readonly `port?: number`, readonly `host?: string`, readonly `store?: PluginStateStore`, readonly `uiDistDir?: string`, readonly `webhookBaseUrl?: string` · [server.ts:25–31](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L25-L31)
- **`RunningCounterServer`** *(interface)* — readonly `url: string`, readonly `port: number`, readonly `close: () => Promise<void>` · [server.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L33-L37)

## Behavior

### `authFromHeaders(req)`

*Takes `req` (`IncomingMessage`); returns `PluginAuthContext`.*

Sets the role header to `req.headers["x-demo-role"]`, sets the raw role to the first item in the role header when `Array.isArray(roleHeader)`, otherwise the role header, returns `{ session: { user: { id: "demo-admin" }, activeOrganizationRole: "admin" } }` if the raw role is "admin" or the raw role is "owner", and returns `{ session: { user: { id: "demo-member" }, activeOrganizationRole: "member" } }` when the raw role is "member", otherwise returns `{ session: null }`.

*Source: [server.ts:39–49](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L39-L49)*

### `readJsonBody(req)`

*Takes `req` (`IncomingMessage`); returns `Promise<unknown>`.*

Returns `new Promise((resolve, reject) => { const chunks: Buffer[] = []; let size = 0; req.on("dat…`.

*Source: [server.ts:51–78](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L51-L78)*

### `sendJson(res, status, body)`

*Takes `res` (`ServerResponse`), `status` (`number`), and `body`.*

Calls `JSON.stringify(body)`, calls `res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-len…`, and calls `res.end(payload)`.

*Source: [server.ts:80–87](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L80-L87)*

### `describeRefusal(error)`

*Takes `error`; returns `{ readonly code: string; readonly message: string; }`.*

Returns `{ code: error.code, message: error.message }` if `error instanceof AuthorizationError`, returns `{ code: error.code, message: error.message }` if `error instanceof CounterRefusalError`, returns `{ code: "STORAGE_CORRUPTION", message: `Corrupted stored state at ${error.key}.` }` if `error instanceof StorageCorruptionError`, and returns `{ code: String(error.code), message: error.message }` when `error instanceof ORPCError`, otherwise returns `{ code: "REFUSED", message: error instanceof Error ? error.message : "Operation refused."…`.

*Source: [server.ts:89–103](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L89-L103)*

### `serveStaticUi(uiDistDir, pathname, res)`

*Takes `uiDistDir` (`string`), `pathname` (`string`), and `res` (`ServerResponse`); returns `boolean`.*

- Sets the target to whether the pathname is "/" or the pathname is the counter's counter mount route or the pathname is ``${coun…`.
- Calls `path.relative(uiDistDir, target)`.
- Returns false if the direction starts with ".." or `path.isAbsolute(rel)`.
- Returns false if `!fs.existsSync(target)` or `!fs.statSync(target).isFile()`.
- Calls `path.extname(target).toLowerCase()`.
- Sets the content type to CONTENT_TYPES[ext] ?? "application/octet-stream.
- Calls `fs.readFileSync(target)`.
- Calls `res.writeHead(200, { "content-type": contentType, "content-length": String(data.length)…`.
- Calls `res.end(data)`.
- Returns true.

*Source: [server.ts:105–121](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L105-L121)*

### `isLocalAddress(address)`

*Takes `address` (`string | undefined`); returns `boolean`.*

Calls `(address ?? "").replace(/^::ffff:/, "")`, returns true if the normalized is "::1" or the normalized starts with "127.", and delegates to `Object.values(os.networkInterfaces()).some((entries) => (entries ?? []).some((entry) =>…`.

*Source: [server.ts:123–129](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L123-L129)*

### `isAllowedAppDirRequest(req)`

*Takes `req` (`IncomingMessage`); returns `boolean`.*

- Returns false if the request's method is not "GET".
- Returns false if the `origin` header is present.
- Sets the sec fetch to `req.headers["sec-fetch-site"]`.
- Returns false if the sec fetch is set and the sec fetch is not "none".
- Sets the host name to `URL.parse(`http://${req.headers.host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1")…`.
- Returns false if the host name is not "localhost" and `net.isIP(hostName)` is 0.
- Delegates to `isLocalAddress(req.socket.remoteAddress)`.

*Source: [server.ts:131–139](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L131-L139)*

### `startCounterServer(options?)`

*Takes optional `options` (`CounterServerOptions`); asynchronously returns `Promise<RunningCounterServer>`.*

- Sets the owned store to nothing (`undefined`).
- Sets the store to nothing (`undefined`).
- When `options.store`:
  - Updates the store to the options' store.
- Otherwise:
  - Updates the owned store to `createPgliteStateStore()`.
  - Updates the store to the owned store.
- Calls `createCounterService({ store, webhook: options.webhookBaseUrl ? { baseUrl: options.webh…`.
- Calls `path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")`.
- Calls `path.resolve(apiRoot, "../ui/dist")`.
- Sets the UI dist directory to `options.uiDistDir ?? defaultUiDist`.
- Sets the read current state to `async (): Promise<State | undefined> => { try { return await service.rpc.get({ sess…`.
- Calls `http.createServer((req, res) => { void (async () => { const parsed = new URL(req.url ??…`.
- Sets the host to options.host ?? "127.0.0.1.
- Sets the requested port to `options.port ?? 5173`.
- Reads `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…`.
- Calls `server.address()`.
- Sets the actual port to the address' port when the address is an object and the address is set, otherwise the requested port.
- Sets the URL to ``http://${host}:${actualPort}``.
- **`close()`** — Reads `new Promise<void>((resolve, reject) => { server.close((err) => (err ? reject(err) :…`, then if the owned store exists, closes the owned store.

*Source: [server.ts:141–260](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L141-L260)*

### `parseHostArg(argv)`

*Takes `argv` (`readonly string[]`); returns `string`.*

- Calls `argv.indexOf("--host")`.
- Sets the flag host to the next entry in the argv when a matching entry was found, otherwise nothing (`undefined`).
- Returns the flag host if the flag host exists.
- Calls `process.env.HOST?.trim()`.
- Returns envHost && envHost.length > 0 ? envHost : "127.0.0.1.

*Source: [server.ts:262–270](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L262-L270)*

### `parsePortArg(argv)`

*Takes `argv` (`readonly string[]`); returns `number`.*

- Calls `argv.indexOf("--port")`.
- When a matching entry was found and the next entry in the argv is not undefined:
  - Parses the next entry in the argv as a number.
  - Returns the parsed if `Number.isInteger(parsed)` and the parsed is at least 0.
- Sets the environment port to the process's environment port.
- When the environment port is present:
  - Parses the environment port as a number.
  - Returns the parsed if `Number.isInteger(parsed)` and the parsed is at least 0.
- Returns 5173.

*Source: [server.ts:272–284](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L272-L284)*

### `(IfStatement)()`

Reads `if (isEntrypoint) { const host = parseHostArg(process.argv.slice(2)); const port = parsePortArg(pro…`.

*Source: [server.ts:288–299](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L288-L299)*
