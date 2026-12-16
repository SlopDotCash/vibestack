# Module Specification: `device.ts`

- **Source:** `packages/vibestack/src/device.ts` (TypeScript, rev `8dfc9e31bef2`)
- **Coverage:** 16 explained · 0 partial · 0 opaque (16 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `AppDirInfo` | readonly `root: string`, readonly `name?: string`, readonly `lang?: string` — *Intent: Parsed response from `/__vibestack/app-dir` (plain root path or JSON metadata).* | `device.ts:L41-L45` |

## Behaviors

### `APP_DIR_PATH` (exported value)

- **Author intent (jsdoc):** Where an app's development server answers with the folder it serves, so a tool tells it from another server.
- **Contract (declared/inferred):** Returns `"__vibestack/app-dir"`

**Execution sequence:**
1. Sets `APP_DIR_PATH` to `"__vibestack/app-dir"`.

<details>
<summary>Details & Provenance (`device.ts:L9`, status: explained)</summary>

- Raw return type: `"__vibestack/app-dir"`
- Source span: `packages/vibestack/src/device.ts:9-9` (offsets `295..345`, hash `020b7c80d3fd`)

</details>

### `lanAddresses` (exported function)

- **Author intent (jsdoc):** This computer's IPv4 addresses on its networks, Wi-Fi first and virtual interfaces last.
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `Object.entries(os.networkInterfaces()) .flatMap(([name, entries]) => (entries ?? []).ma…`.

<details>
<summary>Details & Provenance (`device.ts:L18-L24`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/device.ts:18-24` (offsets `687..1168`, hash `0eeaa12df940`)

</details>

### `accepts` (exported function)

- **Author intent (jsdoc):** Whether a server accepts a connection at `host` and `port`.
- **Inputs:** `host: string`, `port: number`
- **Contract (declared/inferred):** Returns `Promise<boolean>`

**Execution sequence:**
1. Returns `new Promise((resolve) => { const socket = net.connect({ host, port, timeout: TCP_PROBE_MS…`.

<details>
<summary>Details & Provenance (`device.ts:L27-L38`, status: explained)</summary>

- Raw return type: `Promise<boolean>`
- Source span: `packages/vibestack/src/device.ts:27-38` (offsets `1237..1678`, hash `db51f50d3c17`)

</details>

### `parseAppDirResponse` (exported function)

- **Author intent (jsdoc):** Parse a `/__vibestack/app-dir` body, accepting either a plain-text root path or JSON `{ root, name?, lang? }`.
- **Inputs:** `raw: string`
- **Contract (declared/inferred):** Returns `AppDirInfo | undefined`

**Execution sequence:**
1. Stores as `trimmed`: Calls `raw.trim()`.
2. **If** `!trimmed`:
   1. Returns `undefined`.
3. **If** `trimmed.startsWith("{")`:
   1. **Runs protected scope** with failure handling:
      1. Stores as `parsed`: Calls `JSON.parse(trimmed)`.
      2. **If** `typeof parsed.root === "string" && parsed.root.trim()`:
         1. Returns `{ root: parsed.root.trim(), ...(typeof parsed.name === "string" && parsed.name.trim() ? {…`.
      3. Returns `undefined`.
      **On failure** (`any exception`):
         1. Returns `undefined`.
4. Returns `{ root: trimmed }`.

<details>
<summary>Details & Provenance (`device.ts:L48-L67`, status: explained)</summary>

- Raw return type: `AppDirInfo | undefined`
- Source span: `packages/vibestack/src/device.ts:48-67` (offsets `1995..2698`, hash `07b11142e436`)

</details>

### `appDirAt` (exported function)

- **Author intent (jsdoc):** The folder the development server at `baseUrl` serves, when it is an app's that `answerAppDir` answers for.
- **Inputs:** `baseUrl: string`
- **Contract (declared/inferred):** Returns `Promise<string | undefined>`

**Execution sequence:**
1. Sets `url` to `new URL(APP_DIR_PATH, baseUrl)`.
2. Returns `new Promise((resolve) => { const read = (response: http.IncomingMessage) => { if (respons…`.

<details>
<summary>Details & Provenance (`device.ts:L70-L104`, status: explained)</summary>

- Raw return type: `Promise<string | undefined>`
- Source span: `packages/vibestack/src/device.ts:70-104` (offsets `2815..4156`, hash `58b4ef680573`)

</details>

### `namesAnAddress` (function)

- **Inputs:** `host: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `name` to `URL.parse(`http://${host ?? ""}`)?.hostname.replace(/^\[(.*)\]$/, "$1") ?? ""`.
2. Returns `name === "localhost" || net.isIP(name) !== 0`.

<details>
<summary>Details & Provenance (`device.ts:L106-L109`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device.ts:106-109` (offsets `4158..4369`, hash `b97b2a540f95`)

</details>

### `fromThisComputer` (function)

- **Inputs:** `address: string | undefined`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `own`: Calls `(address ?? "").replace(/^::ffff:/, "")`.
2. Returns `own === "::1" || own.startsWith("127.") || Object.values(os.networkInterfaces()).some((en…`.

<details>
<summary>Details & Provenance (`device.ts:L111-L114`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device.ts:111-114` (offsets `4371..4658`, hash `0f5a1b7a813e`)

</details>

### `askedByABrowser` (function)

- **Inputs:** `req: http.IncomingMessage`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `site` to `req.headers["sec-fetch-site"]`.
2. Returns `req.headers.origin !== undefined || (site !== undefined && site !== "none")`.

<details>
<summary>Details & Provenance (`device.ts:L116-L119`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/device.ts:116-119` (offsets `4660..4856`, hash `6d97fb418b73`)

</details>

### `answerAppDir` (exported function)

- **Author intent (jsdoc):** A development server's answer at `APP_DIR_PATH`, under its base or at its root: the folder it serves. Only a program on this computer that names the server by an address or `localhost` is answered: never another computer, never a page, which sends its origin, and never a page on another site that points its own name at this computer.
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. **Implements service methods:**
   **Method** `configureServer(server)`:
      1. Stores as `root`: Calls `fs.realpathSync(server.config.root)`.
      2. Sets `paths` to `new Set([`/${APP_DIR_PATH}`, `${server.config.base}${APP_DIR_PATH}`])`.
      3. Calls `server.middlewares.use((req, res, next) => { if (!paths.has(req.url ?? "")) return next…`.

<details>
<summary>Details & Provenance (`device.ts:L126-L140`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/vibestack/src/device.ts:126-140` (offsets `5211..5775`, hash `a89aefd27946`)

</details>
