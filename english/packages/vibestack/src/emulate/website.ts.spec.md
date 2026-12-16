# website.ts

*Source: [packages/vibestack/src/emulate/website.ts](../../../../../packages/vibestack/src/emulate/website.ts) · TypeScript · rev `fa53c3af0af4`*

## Types & Contracts

- **`WebsiteTwinPage`** *(interface)* — readonly `site: WebsiteTwin`, readonly `run: string`, readonly `url: string` · [website.ts:8–12](../../../../../packages/vibestack/src/emulate/website.ts#L8-L12)
- **`WebsiteTwinServerConfig`** *(interface)* — readonly `sites: readonly Pick<WebsiteTwin, "id" | "title" | "actions" | "search">[]`, readonly `options?: Pick<EmulatorOptions, "port" | "maxBodyBytes" | "maxNamespaces" | "maxR…`, readonly `assets?: Readonly<Record<string, string | Uint8Array>>`, readonly `initial: (page: WebsiteTwinPage) => S`, readonly `render: (state: Readonly<S>, page: WebsiteTwinPage) => string`, readonly `apply: ( state: Readonly<S>, action: string, fields: Readonly<Record<string, u…` · [website.ts:14–23](../../../../../packages/vibestack/src/emulate/website.ts#L14-L23)

## Behavior

### `websiteRequest(req, res)`

*Takes `req: IncomingMessage`, `res: ServerResponse`; returns `URL | undefined`.*

- Computes `{ host, origin, referer }` as `req.headers`.
- Computes `port` as `req.socket.localPort === 80 ? "" : `:${req.socket.localPort}``.
- Returns if `host` is not `127.0.0.1${port}` and `host` is not `localhost${port}`.
- Computes `base` as ``http://${host}``.
- Calls `URL.parse(req.url ?? "/", base)` (as `url`).
- Computes `source` as `req.headers["sec-fetch-site"]`.
- Returns if `url` is missing or false or `url.origin` is not `base` or `!req.url?.startsWith("/")` or `req.url.startsWith("//")` or `origin` is present and `origin` is not `base` or `(refer…`.
- Calls `res.setHeader("cache-control", "no-store")`.
- Calls `res.setHeader("cross-origin-resource-policy", "same-origin")`.
- Calls `res.setHeader("referrer-policy", "same-origin")`.
- Calls `res.setHeader("x-content-type-options", "nosniff")`.
- Calls `res.setHeader("content-security-policy", [ "default-src 'none'", "style-src 'self'", "i…`.
- Returns `url`.

*Source: [website.ts:25–48](../../../../../packages/vibestack/src/emulate/website.ts#L25-L48)*

### `shell(title, body)`

*Takes `title: string`, `body: string`; returns `string`.*

Returns ``<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content…`.

*Source: [website.ts:50–52](../../../../../packages/vibestack/src/emulate/website.ts#L50-L52)*

### `createWebsiteTwinServer(config)`

*Takes `config: WebsiteTwinServerConfig<S>`; asynchronously returns `Promise<RunningEmulator<S>>`.*

- Calls `parseWebsiteTwinCatalog({ version: 1, sites: config.sites.map((site) => ({ ...site, pat…` (as `catalog`).
- Computes `byId` as `new Map(catalog.sites.map((site) => [site.id, site]))`.
- Computes `defaultNamespace` as ``${catalog.sites[0]!.id}:default``.
- Computes `routes` as `new Map<string, WebsiteTwin>()`.
- **For const site of catalog.sites:**
  - Saves `site.path` in `routes`.
  - **For const suffix of ["/state", "/actions", "/reset"]:**
    - Saves `site.apiPath + suffix` in `routes`.
- Computes `assets` as `new Map<string, { body: Uint8Array; contentType: string }>()`.
- Computes `types` as `new Map([ ["css", "text/css"], ["js", "text/javascript"], ["webp", "image/webp"], […`.
- **For const [name, body] of Object.entries(config.assets ?? {}):**
  - Computes `extension` as `/^\/assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.([a-z]+)$/.exec(name)?.[1]`.
  - Computes `contentType` as `extension && types.get(extension)`.
  - Throws `Error` if `contentType` is missing or false.
  - Saves `name` in `assets`.
- Helper **`pageFor(namespace)`:**
  - Calls `namespace.split(":")` (as `[id, run]`).
  - Calls `byId.get(id)` (as `site`).
  - Throws `Error` (`"Invalid twin namespace"`) if `site` is missing or false or `!isWebsiteTwinName(run)` or `namespace` is not `${id}:${run}`.
  - Returns `{ site, run, url: `${site.path}?run=${run}` }`.
- Returns the result of `createEmulatorServer({ options: { port: config.options?.port, maxBodyBytes: config.opti…`.

*Source: [website.ts:54–161](../../../../../packages/vibestack/src/emulate/website.ts#L54-L161)*
