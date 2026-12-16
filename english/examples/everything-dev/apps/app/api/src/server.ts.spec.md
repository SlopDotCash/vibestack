# server.ts

*Source: [examples/everything-dev/apps/app/api/src/server.ts](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts) · TypeScript · rev `ae42916d9f08`*

## Types & Contracts

- **`CounterServerOptions`** *(interface)* — readonly `port?: number`, readonly `host?: string`, readonly `store?: PluginStateStore`, readonly `uiDistDir?: string`, readonly `webhookBaseUrl?: string` · [server.ts:25–31](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L25-L31)
- **`RunningCounterServer`** *(interface)* — readonly `url: string`, readonly `port: number`, readonly `close: () => Promise<void>` · [server.ts:33–37](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L33-L37)

## Behavior

### `authFromHeaders(req)`

*Takes `req` (`IncomingMessage`); returns `PluginAuthContext`.*

- Sets `roleHeader` to `req.headers["x-demo-role"]`.
- Sets `rawRole` to `roleHeader[0]` when `Array.isArray(roleHeader)`, otherwise `roleHeader`.
- Returns `{ session: { user: { id: "demo-admin" }, activeOrganizationRole: "admin" } }` if `rawRole` is "admin" or `rawRole` is "owner".
- Returns `{ session: { user: { id: "demo-member" }, activeOrganizationRole: "member" } }` if `rawRole` is "member".
- Returns `{ session: null }`.

*Source: [server.ts:39–49](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L39-L49)*

### `readJsonBody(req)`

*Takes `req` (`IncomingMessage`); returns `Promise<unknown>`.*

Returns `new Promise((resolve, reject) => { const chunks: Buffer[] = []; let size = 0; req.on("dat…`.

*Source: [server.ts:51–78](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L51-L78)*

### `sendJson(res, status, body)`

*Takes `res` (`ServerResponse`), `status` (`number`), and `body`.*

Calls `JSON.stringify(body)` (as `payload`), calls `res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-len…`, and calls `res.end(payload)`.

*Source: [server.ts:80–87](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L80-L87)*

### `describeRefusal(error)`

*Takes `error`; returns `{ readonly code: string; readonly message: string; }`.*

- Returns `{ code: error.code, message: error.message }` if `error instanceof AuthorizationError`.
- Returns `{ code: error.code, message: error.message }` if `error instanceof CounterRefusalError`.
- Returns `{ code: "STORAGE_CORRUPTION", message: `Corrupted stored state at ${error.key}.` }` if `error instanceof StorageCorruptionError`.
- Returns `{ code: String(error.code), message: error.message }` if `error instanceof ORPCError`.
- Returns `{ code: "REFUSED", message: error instanceof Error ? error.message : "Operation refused."…`.

*Source: [server.ts:89–103](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L89-L103)*

### `serveStaticUi(uiDistDir, pathname, res)`

*Takes `uiDistDir` (`string`), `pathname` (`string`), and `res` (`ServerResponse`); returns `boolean`.*

- Sets `target` to `pathname === "/" || pathname === counter.counterMount.route || pathname === `${coun…`.
- Calls `path.relative(uiDistDir, target)` (as `rel`).
- Returns `false` if `rel` starts with `".."` or `path.isAbsolute(rel)`.
- Returns `false` if `!fs.existsSync(target)` or `!fs.statSync(target).isFile()`.
- Calls `path.extname(target).toLowerCase()` (as `ext`).
- Sets `contentType` to `CONTENT_TYPES[ext] ?? "application/octet-stream"`.
- Calls `fs.readFileSync(target)` (as `data`).
- Calls `res.writeHead(200, { "content-type": contentType, "content-length": String(data.length)…`.
- Calls `res.end(data)`.
- Returns `true`.

*Source: [server.ts:105–121](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L105-L121)*

### `isLocalAddress(address)`

*Takes `address` (`string | undefined`); returns `boolean`.*

Calls `(address ?? "").replace(/^::ffff:/, "")` (as `normalized`), returns `true` if `normalized` is "::1" or `normalized` starts with `"127."`, and returns the result of `Object.values(os.networkInterfaces()).some((entries) => (entries ?? []).some((entry) =>…`.

*Source: [server.ts:123–129](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L123-L129)*

### `isAllowedAppDirRequest(req)`

*Takes `req` (`IncomingMessage`); returns `boolean`.*

- Returns `false` if `req.method` is not "GET".
- Returns `false` if `req.headers.origin` is present.
- Sets `secFetch` to `req.headers["sec-fetch-site"]`.
- Returns `false` if `secFetch` is present and `secFetch` is not "none".
- Sets `hostName` to `URL.parse(`http://${req.headers.host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1")…`.
- Returns `false` if `hostName` is not "localhost" and `net.isIP(hostName)` is `0`.
- Returns the result of `isLocalAddress(req.socket.remoteAddress)`.

*Source: [server.ts:131–139](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L131-L139)*

### `startCounterServer(options?)`

*Takes optional `options` (`CounterServerOptions`); asynchronously returns `Promise<RunningCounterServer>`.*

- Sets `ownedStore` to `undefined`.
- Sets `store` to `undefined`.
- **If** `options.store`:
  - Updates `store = options.store`.
- **Otherwise:**
  - Updates `ownedStore = createPgliteStateStore()`.
  - Updates `store = ownedStore`.
- Calls `createCounterService({ store, webhook: options.webhookBaseUrl ? { baseUrl: options.webh…` (as `service`).
- Calls `path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")` (as `apiRoot`).
- Calls `path.resolve(apiRoot, "../ui/dist")` (as `defaultUiDist`).
- Sets `uiDistDir` to `options.uiDistDir ?? defaultUiDist`.
- Sets `readCurrentState` to `async (): Promise<State | undefined> => { try { return await service.rpc.get({ sess…`.
- Calls `http.createServer((req, res) => { void (async () => { const parsed = new URL(req.url ??…` (as `server`).
- Sets `host` to `options.host ?? "127.0.0.1"`.
- Sets `requestedPort` to `options.port ?? 5173`.
- Reads `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…`.
- Calls `server.address()` (as `address`).
- Sets `actualPort` to `address.port` when `address` is an object and `address` is not null, otherwise `requestedPort`.
- Sets `url` to ``http://${host}:${actualPort}``.
- **`close()`** — Reads `new Promise<void>((resolve, reject) => { server.close((err) => (err ? reject(err) :…`, then if `ownedStore`, Closes `ownedStore`.

*Source: [server.ts:141–260](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L141-L260)*

### `parseHostArg(argv)`

*Takes `argv` (`readonly string[]`); returns `string`.*

- Calls `argv.indexOf("--host")` (as `flagIndex`).
- Sets `flagHost` to `argv[flagIndex + 1]` when `flagIndex` is at least `0`, otherwise `undefined`.
- Returns `flagHost` if `flagHost`.
- Calls `process.env.HOST?.trim()` (as `envHost`).
- Returns `envHost && envHost.length > 0 ? envHost : "127.0.0.1"`.

*Source: [server.ts:262–270](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L262-L270)*

### `parsePortArg(argv)`

*Takes `argv` (`readonly string[]`); returns `number`.*

- Calls `argv.indexOf("--port")` (as `flagIndex`).
- **If** `flagIndex` is at least `0` and `argv[flagIndex + 1]` is not `undefined`:
  - Calls `Number(argv[flagIndex + 1])` (as `parsed`).
  - Returns `parsed` if `Number.isInteger(parsed)` and `parsed` is at least `0`.
- Sets `envPort` to `process.env.PORT`.
- **If** `envPort` is present:
  - Calls `Number(envPort)` (as `parsed`).
  - Returns `parsed` if `Number.isInteger(parsed)` and `parsed` is at least `0`.
- Returns `5173`.

*Source: [server.ts:272–284](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L272-L284)*

### `(IfStatement)()`

Reads `if (isEntrypoint) { const host = parseHostArg(process.argv.slice(2)); const port = parsePortArg(pro…`.

*Source: [server.ts:288–299](../../../../../../../examples/everything-dev/apps/app/api/src/server.ts#L288-L299)*
