# twins.ts

*Source: [packages/vibestack/src/emulate/twins.ts](../../../../../packages/vibestack/src/emulate/twins.ts) · TypeScript · rev `b72c0d18130a`*

## Types & Contracts

- **`WebsiteTwin`** *(interface)* — readonly `id: string`, readonly `title: string`, readonly `path: string`, readonly `apiPath: string`, readonly `actions: readonly string[]`, readonly `readOnly?: boolean`, readonly `search?: { readonly label: string; readonly field: string }` · [twins.ts:3–11](../../../../../packages/vibestack/src/emulate/twins.ts#L3-L11)
- **`WebsiteTwinCatalog`** *(interface)* — readonly `version: 1`, readonly `sites: readonly WebsiteTwin[]` · [twins.ts:13–16](../../../../../packages/vibestack/src/emulate/twins.ts#L13-L16)
- **`WebsiteTwinTarget`** *(interface)* — readonly `url: string`, readonly `stateUrl: string`, readonly `actionsUrl: string`, readonly `resetUrl: string` · [twins.ts:18–23](../../../../../packages/vibestack/src/emulate/twins.ts#L18-L23)
- **`WebsiteTwinDiscovery`** *(interface)* — readonly `origin: string`, readonly `run: string`, readonly `sites: readonly WebsiteTwinTarget[]` · [twins.ts:25–29](../../../../../packages/vibestack/src/emulate/twins.ts#L25-L29)
- **`WebsiteTwinOptions`** *(interface)* — readonly `baseUrl?: string`, readonly `run?: string`, readonly `site?: string`, readonly `fetchImpl?: typeof fetch` · [twins.ts:31–36](../../../../../packages/vibestack/src/emulate/twins.ts#L31-L36)

## Behavior

### `isWebsiteTwinName(name)`

*Takes `name`; returns `boolean`.*

Returns `typeof name === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(name)`.

*Source: [twins.ts:38–39](../../../../../packages/vibestack/src/emulate/twins.ts#L38-L39)*

### `localPath(value, field)`

*Takes `value` and `field` (`string`); returns `string`.*

Throws `Error` if `value` is not a string or `value` does not start with `"/"` or `value` starts with `"//"` or `/[\\?#%\s\p{Cc}]/u.test(value)` or `new URL(value, "http://1…`, then returns `value`.

*Source: [twins.ts:41–50](../../../../../packages/vibestack/src/emulate/twins.ts#L41-L50)*

### `searchControl(value, field)`

*Takes `value` and `field` (`string`); returns `{ readonly label: string; readonly field: string; } | undefined`.*

Returns if `value` is missing, throws `Error` if `value` is missing or false or `value` is not an object or `!("field" in value)` or `!isWebsiteTwinName(value.field)` or `!("label" in value)` or `typeof value.label …`, and returns `{ label: value.label, field: value.field }`.

*Source: [twins.ts:52–61](../../../../../packages/vibestack/src/emulate/twins.ts#L52-L61)*

### `parseWebsiteTwinCatalog(raw)`

*Takes `raw`; returns `WebsiteTwinCatalog`.*

Throws `Error` if `raw` is missing or false or `raw` is not an object or `!("version" in raw)` or `raw.version` is not `1` or `!("sites" in raw)` or `!Array.isArray(raw.sites)` or `raw.sites.…`, sets `ids` to `new Set<string>()`, calls `raw.sites.map((item: unknown, index: number): WebsiteTwin => { const field = `sites[${i…` (as `sites`), and returns `{ version: 1, sites }`.

*Source: [twins.ts:63–102](../../../../../packages/vibestack/src/emulate/twins.ts#L63-L102)*

### `loopbackOrigin(baseUrl)`

*Takes `baseUrl` (`string`); returns `string`.*

Calls `URL.parse(baseUrl)` (as `url`), throws `Error` if `url` is missing or false or `!["http:", "https:"].includes(url.protocol)` or `!["127.0.0.1", "[::1]", "localhost"].includes(url.hostname)` or `url.username` or `url.p…`, and returns `url.origin`.

*Source: [twins.ts:104–114](../../../../../packages/vibestack/src/emulate/twins.ts#L104-L114)*

### `discoverWebsiteTwins(options?)`

*Takes optional `options` (`WebsiteTwinOptions`); asynchronously returns `Promise<WebsiteTwinDiscovery>`.*

- Sets `configured` to `undefined` when `process` is a undefined, otherwise `process.env?.VIBESTACK_TWINS_URL`.
- Calls `loopbackOrigin(options.baseUrl ?? configured ?? "http://127.0.0.1:4319")` (as `origin`).
- Sets `run` to `options.run ?? "default"`.
- Throws `Error` if `!isWebsiteTwinName(run)`.
- Throws `Error` (`"Invalid twin site name"`) if `options.site` is present and `!isWebsiteTwinName(options.site)`.
- Sets `url` to ``${origin}/api/catalog``.
- Awaits `(options.fetchImpl ?? fetch)(url, { signal: AbortSignal.timeout(5000), ...(options.run …` (as `response`).
- **If** `response.ok` is missing or false or `response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase()` is not "application/json":
  - Awaits `response.body?.cancel()`.
  - Throws `Error`.
- Awaits `readBoundedBytes(response, 1024 * 1024)` (as `content`).
- Sets `raw` to `undefined`.
- Tries to updates `raw = JSON.parse(new TextDecoder().decode(content))`; if that fails, throws `Error` (``Invalid JSON from ${url}``).
- Calls `parseWebsiteTwinCatalog(raw)` (as `catalog`).
- Calls `catalog.sites.filter((site) => options.site === undefined || site.id === options.site)` (as `sites`).
- Throws `Error` (``Unknown twin site "${options.site}"``) if `sites` is empty.
- Returns `{ version: 1, origin, run, sites: sites.map((site) => { const api = origin + site.apiPath…`.

*Source: [twins.ts:116–162](../../../../../packages/vibestack/src/emulate/twins.ts#L116-L162)*
