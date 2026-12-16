# Module Specification: `server.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/server.ts` (TypeScript, rev `ae42916d9f08`)
- **Coverage:** 13 explained · 1 partial · 1 opaque (15 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `CounterServerOptions` | readonly `port?: number`, readonly `host?: string`, readonly `store?: PluginStateStore`, readonly `uiDistDir?: string`, readonly `webhookBaseUrl?: string` | `server.ts:L25-L31` |
| export interface | `RunningCounterServer` | readonly `url: string`, readonly `port: number`, readonly `close: () => Promise<void>` | `server.ts:L33-L37` |

## Behaviors

### `authFromHeaders` (function)

- **Inputs:** `req: IncomingMessage`
- **Contract (declared/inferred):** Returns `PluginAuthContext`

**Execution sequence:**
1. Sets `roleHeader` to `req.headers["x-demo-role"]`.
2. Sets `rawRole` to `Array.isArray(roleHeader) ? roleHeader[0] : roleHeader`.
3. **If** `rawRole === "admin" || rawRole === "owner"`:
   1. Returns `{ session: { user: { id: "demo-admin" }, activeOrganizationRole: "admin" } }`.
4. **If** `rawRole === "member"`:
   1. Returns `{ session: { user: { id: "demo-member" }, activeOrganizationRole: "member" } }`.
5. Returns `{ session: null }`.

<details>
<summary>Details & Provenance (`server.ts:L39-L49`, status: explained)</summary>

- Raw return type: `PluginAuthContext`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:39-49` (offsets `1340..1830`, hash `75ce0056cb6d`)

</details>

### `readJsonBody` (function)

- **Inputs:** `req: IncomingMessage`
- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns `new Promise((resolve, reject) => { const chunks: Buffer[] = []; let size = 0; req.on("dat…`.

<details>
<summary>Details & Provenance (`server.ts:L51-L78`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:51-78` (offsets `1832..2581`, hash `c173d50f4426`)

</details>

### `sendJson` (function)

- **Inputs:** `res: ServerResponse`, `status: number`, `body: unknown`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Stores as `payload`: Calls `JSON.stringify(body)`.
2. Calls `res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-len…`.
3. Calls `res.end(payload)`.

<details>
<summary>Details & Provenance (`server.ts:L80-L87`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:80-87` (offsets `2583..2867`, hash `fea8c33f786c`)

</details>

### `describeRefusal` (function)

- **Inputs:** `error: unknown`
- **Contract (declared/inferred):** Returns `{ readonly code: string; readonly message: string; }`

**Execution sequence:**
1. **If** `error instanceof AuthorizationError`:
   1. Returns `{ code: error.code, message: error.message }`.
2. **If** `error instanceof CounterRefusalError`:
   1. Returns `{ code: error.code, message: error.message }`.
3. **If** `error instanceof StorageCorruptionError`:
   1. Returns `{ code: "STORAGE_CORRUPTION", message: `Corrupted stored state at ${error.key}.` }`.
4. **If** `error instanceof ORPCError`:
   1. Returns `{ code: String(error.code), message: error.message }`.
5. Returns `{ code: "REFUSED", message: error instanceof Error ? error.message : "Operation refused."…`.

<details>
<summary>Details & Provenance (`server.ts:L89-L103`, status: explained)</summary>

- Raw return type: `{ readonly code: string; readonly message: string; }`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:89-103` (offsets `2869..3534`, hash `eea714c407a3`)

</details>

### `serveStaticUi` (function)

- **Inputs:** `uiDistDir: string`, `pathname: string`, `res: ServerResponse`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `target` to `pathname === "/" || pathname === counter.counterMount.route || pathname === `${coun…`.
2. Stores as `rel`: Calls `path.relative(uiDistDir, target)`.
3. **If** `rel.startsWith("..") || path.isAbsolute(rel)`:
   1. Returns `false`.
4. **If** `!fs.existsSync(target) || !fs.statSync(target).isFile()`:
   1. Returns `false`.
5. Stores as `ext`: Calls `path.extname(target).toLowerCase()`.
6. Sets `contentType` to `CONTENT_TYPES[ext] ?? "application/octet-stream"`.
7. Stores as `data`: Calls `fs.readFileSync(target)`.
8. Calls `res.writeHead(200, { "content-type": contentType, "content-length": String(data.length)…`.
9. Calls `res.end(data)`.
10. Returns `true`.

<details>
<summary>Details & Provenance (`server.ts:L105-L121`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:105-121` (offsets `3536..4347`, hash `dedd56076ca5`)

</details>

### `isLocalAddress` (function)

- **Inputs:** `address: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `normalized`: Calls `(address ?? "").replace(/^::ffff:/, "")`.
2. **If** `normalized === "::1" || normalized.startsWith("127.")`:
   1. Returns `true`.
3. Returns result of: Calls `Object.values(os.networkInterfaces()).some((entries) => (entries ?? []).some((entry) =>…`.

<details>
<summary>Details & Provenance (`server.ts:L123-L129`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:123-129` (offsets `4349..4687`, hash `4a9e95903c88`)

</details>

### `isAllowedAppDirRequest` (function)

- **Inputs:** `req: IncomingMessage`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `req.method !== "GET"`:
   1. Returns `false`.
2. **If** `req.headers.origin !== undefined`:
   1. Returns `false`.
3. Sets `secFetch` to `req.headers["sec-fetch-site"]`.
4. **If** `secFetch !== undefined && secFetch !== "none"`:
   1. Returns `false`.
5. Sets `hostName` to `URL.parse(`http://${req.headers.host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1")…`.
6. **If** `hostName !== "localhost" && net.isIP(hostName) === 0`:
   1. Returns `false`.
7. Returns result of: Calls `isLocalAddress(req.socket.remoteAddress)`.

<details>
<summary>Details & Provenance (`server.ts:L131-L139`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:131-139` (offsets `4689..5203`, hash `2cfb04aacf94`)

</details>

### `startCounterServer` (exported function)

- **Inputs:** `options: CounterServerOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<RunningCounterServer>`

**Execution sequence:**
1. Sets `ownedStore` to `undefined`.
2. Sets `store` to `undefined`.
3. **If** `options.store`:
   1. Mutates state: store = options.store.
   **Otherwise:**
      1. Mutates state: ownedStore = createPgliteStateStore().
      2. Mutates state: store = ownedStore.
4. Stores as `service`: Calls `createCounterService({ store, webhook: options.webhookBaseUrl ? { baseUrl: options.webh…`.
5. Stores as `apiRoot`: Calls `path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")`.
6. Stores as `defaultUiDist`: Calls `path.resolve(apiRoot, "../ui/dist")`.
7. Sets `uiDistDir` to `options.uiDistDir ?? defaultUiDist`.
8. Sets `readCurrentState` to `async (): Promise<State | undefined> => { try { return await service.rpc.get({ sess…`.
9. Stores as `server`: Calls `http.createServer((req, res) => { void (async () => { const parsed = new URL(req.url ??…`.
10. Sets `host` to `options.host ?? "127.0.0.1"`.
11. Sets `requestedPort` to `options.port ?? 5173`.
12. **[Opaque expression]** `new Promise<void>((resolve, reject) => { server.once("error", reject); server.liste…` (`server.ts:L236-L242`).
13. Stores as `address`: Calls `server.address()`.
14. Sets `actualPort` to `typeof address === "object" && address !== null ? address.port : requestedPort`.
15. Sets `url` to ``http://${host}:${actualPort}``.
16. **Implements service methods:**
   **Method** `close()`:
      1. **[Opaque expression]** `new Promise<void>((resolve, reject) => { server.close((err) => (err ? reject(err) :…` (`server.ts:L252-L254`).
      2. **If** `ownedStore`:
         1. Closes `ownedStore`.

<details>
<summary>Details & Provenance (`server.ts:L141-L260`, status: partial)</summary>

- Raw return type: `Promise<RunningCounterServer>`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:141-260` (offsets `5205..9347`, hash `7c970902c76d`)

</details>

### `parseHostArg` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `flagIndex`: Calls `argv.indexOf("--host")`.
2. Sets `flagHost` to `flagIndex >= 0 ? argv[flagIndex + 1] : undefined`.
3. **If** `flagHost`:
   1. Returns `flagHost`.
4. Stores as `envHost`: Calls `process.env.HOST?.trim()`.
5. Returns `envHost && envHost.length > 0 ? envHost : "127.0.0.1"`.

<details>
<summary>Details & Provenance (`server.ts:L262-L270`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:262-270` (offsets `9349..9671`, hash `c0565a00f458`)

</details>

### `parsePortArg` (function)

- **Inputs:** `argv: readonly string[]`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `flagIndex`: Calls `argv.indexOf("--port")`.
2. **If** `flagIndex >= 0 && argv[flagIndex + 1] !== undefined`:
   1. Stores as `parsed`: Calls `Number(argv[flagIndex + 1])`.
   2. **If** `Number.isInteger(parsed) && parsed >= 0`:
      1. Returns `parsed`.
3. Sets `envPort` to `process.env.PORT`.
4. **If** `envPort !== undefined`:
   1. Stores as `parsed`: Calls `Number(envPort)`.
   2. **If** `Number.isInteger(parsed) && parsed >= 0`:
      1. Returns `parsed`.
5. Returns `5173`.

<details>
<summary>Details & Provenance (`server.ts:L272-L284`, status: explained)</summary>

- Raw return type: `number`
- Source span: `examples/everything-dev/apps/app/api/src/server.ts:272-284` (offsets `9673..10138`, hash `ba3b821c4d77`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (isEntrypoint) { const host = parseHostArg(process.argv.slice(2)); const port = parsePortArg(pro…` (`server.ts:L288-L299`).

<details>
<summary>Details & Provenance (`server.ts:L288-L299`, status: opaque)</summary>

- Source span: `examples/everything-dev/apps/app/api/src/server.ts:288-299` (offsets `10261..10772`, hash `0ecd2657909d`)

</details>
