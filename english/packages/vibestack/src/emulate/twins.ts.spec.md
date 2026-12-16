# Module Specification: `twins.ts`

- **Source:** `packages/vibestack/src/emulate/twins.ts` (TypeScript, rev `b72c0d18130a`)
- **Coverage:** 11 explained · 0 partial · 0 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `WebsiteTwin` | readonly `id: string`, readonly `title: string`, readonly `path: string`, readonly `apiPath: string`, readonly `actions: readonly string[]`, readonly `readOnly?: boolean`, readonly `search?: { readonly label: string; readonly field: string }` | `twins.ts:L3-L11` |
| export interface | `WebsiteTwinCatalog` | readonly `version: 1`, readonly `sites: readonly WebsiteTwin[]` | `twins.ts:L13-L16` |
| export interface | `WebsiteTwinTarget` | readonly `url: string`, readonly `stateUrl: string`, readonly `actionsUrl: string`, readonly `resetUrl: string` | `twins.ts:L18-L23` |
| export interface | `WebsiteTwinDiscovery` | readonly `origin: string`, readonly `run: string`, readonly `sites: readonly WebsiteTwinTarget[]` | `twins.ts:L25-L29` |
| export interface | `WebsiteTwinOptions` | readonly `baseUrl?: string`, readonly `run?: string`, readonly `site?: string`, readonly `fetchImpl?: typeof fetch` | `twins.ts:L31-L36` |

## Behaviors

### `isWebsiteTwinName` (exported function)

- **Inputs:** `name: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof name === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(name)`.

<details>
<summary>Details & Provenance (`twins.ts:L38-L39`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/emulate/twins.ts:38-39` (offsets `935..1068`, hash `91760a812993`)

</details>

### `localPath` (function)

- **Inputs:** `value: unknown`, `field: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") |…`:
   1. **Throws** `new Error(`Twin catalog ${field} must be an origin-relative path without a quer…`.
2. Returns `value`.

<details>
<summary>Details & Provenance (`twins.ts:L41-L50`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/twins.ts:41-50` (offsets `1070..1451`, hash `aefb3cd32b99`)

</details>

### `searchControl` (function)

- **Inputs:** `value: unknown`, `field: string`
- **Contract (declared/inferred):** Returns `{ readonly label: string; readonly field: string; } | undefined`

**Execution sequence:**
1. **If** `value === undefined`:
   1. Returns `void`.
2. **If** `!value || typeof value !== "object" || !("field" in value) || !isWebsiteTwinNam…`:
   1. **Throws** `new Error(`Twin catalog ${field}.search requires a field name and an accessible…`.
3. Returns `{ label: value.label, field: value.field }`.

<details>
<summary>Details & Provenance (`twins.ts:L52-L61`, status: explained)</summary>

- Raw return type: `{ readonly label: string; readonly field: string; } | undefined`
- Source span: `packages/vibestack/src/emulate/twins.ts:52-61` (offsets `1453..1959`, hash `38d391dd78d8`)

</details>

### `parseWebsiteTwinCatalog` (exported function)

- **Inputs:** `raw: unknown`
- **Contract (declared/inferred):** Returns `WebsiteTwinCatalog`

**Execution sequence:**
1. **If** `!raw || typeof raw !== "object" || !("version" in raw) || raw.version !== 1 || …`:
   1. **Throws** `new Error("Expected a version 1 twin catalog with a non-empty sites array")`.
2. Sets `ids` to `new Set<string>()`.
3. Stores as `sites`: Calls `raw.sites.map((item: unknown, index: number): WebsiteTwin => { const field = `sites[${i…`.
4. Returns `{ version: 1, sites }`.

<details>
<summary>Details & Provenance (`twins.ts:L63-L102`, status: explained)</summary>

- Raw return type: `WebsiteTwinCatalog`
- Source span: `packages/vibestack/src/emulate/twins.ts:63-102` (offsets `1961..3831`, hash `e58b5b470578`)

</details>

### `loopbackOrigin` (function)

- **Inputs:** `baseUrl: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `url`: Calls `URL.parse(baseUrl)`.
2. **If** `!url || !["http:", "https:"].includes(url.protocol) || !["127.0.0.1", "[::1]", …`:
   1. **Throws** `new Error("Expected a loopback HTTP(S) origin without credentials, path, query …`.
3. Returns `url.origin`.

<details>
<summary>Details & Provenance (`twins.ts:L104-L114`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/twins.ts:104-114` (offsets `3833..4253`, hash `d07ab331cf71`)

</details>

### `discoverWebsiteTwins` (exported function)

- **Inputs:** `options: WebsiteTwinOptions`
- **Contract (declared/inferred):** Asynchronously returns `Promise<WebsiteTwinDiscovery>`

**Execution sequence:**
1. Sets `configured` to `typeof process === "undefined" ? undefined : process.env?.VIBESTACK_TWINS_URL`.
2. Stores as `origin`: Calls `loopbackOrigin(options.baseUrl ?? configured ?? "http://127.0.0.1:4319")`.
3. Sets `run` to `options.run ?? "default"`.
4. **If** `!isWebsiteTwinName(run)`:
   1. **Throws** `new Error("Twin run must contain 1–64 letters, digits, underscores or hyphens")`.
5. **If** `options.site !== undefined && !isWebsiteTwinName(options.site)`:
   1. **Throws** `new Error("Invalid twin site name")`.
6. Sets `url` to ``${origin}/api/catalog``.
7. Stores as `response`: Awaits `(options.fetchImpl ?? fetch)(url, { signal: AbortSignal.timeout(5000), ...(options.run …`.
8. **If** `!response.ok || response.headers.get("content-type")?.split(";")[0]?.trim().toL…`:
   1. Awaits `response.body?.cancel()`.
   2. **Throws** `new Error(`Expected JSON from ${url}, received HTTP ${response.status}`)`.
9. Stores as `content`: Awaits `readBoundedBytes(response, 1024 * 1024)`.
10. Sets `raw` to `undefined`.
11. **Runs protected scope** with failure handling:
   1. Mutates state: raw = JSON.parse(new TextDecoder().decode(content)).
   **On failure** (`any exception`):
      1. **Throws** `new Error(`Invalid JSON from ${url}`)`.
12. Stores as `catalog`: Calls `parseWebsiteTwinCatalog(raw)`.
13. Stores as `sites`: Calls `catalog.sites.filter((site) => options.site === undefined || site.id === options.site)`.
14. **If** `sites.length === 0`:
   1. **Throws** `new Error(`Unknown twin site "${options.site}"`)`.
15. Returns `{ version: 1, origin, run, sites: sites.map((site) => { const api = origin + site.apiPath…`.

<details>
<summary>Details & Provenance (`twins.ts:L116-L162`, status: explained)</summary>

- Raw return type: `Promise<WebsiteTwinDiscovery>`
- Source span: `packages/vibestack/src/emulate/twins.ts:116-162` (offsets `4255..6395`, hash `4d49c2637f04`)

</details>
