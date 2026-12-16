# website.ts

*Source: [packages/vibestack/src/emulate/website.ts](../../../../../packages/vibestack/src/emulate/website.ts) · TypeScript · rev `fa53c3af0af4`*

## Data Shapes & Contracts

### `WebsiteTwinPage` *(Data Shape)* · [website.ts:8–12](../../../../../packages/vibestack/src/emulate/website.ts#L8-L12)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **site** | `WebsiteTwin` | required, read-only |
| **run** | text | required, read-only |
| **url** | text | required, read-only |

### `WebsiteTwinServerConfig` *(Data Shape)* · [website.ts:14–23](../../../../../packages/vibestack/src/emulate/website.ts#L14-L23)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sites** | `Pick<WebsiteTwin, "id" \| "title" \| "actions" \| "search">[]` | required, read-only |
| **options** | `Pick<EmulatorOptions, "port" \| "maxBodyBytes" \| "maxNamespaces" \| "maxR…` | optional, read-only |
| **assets** | `Readonly<Record<string, string` or `Uint8Array>>` | optional, read-only |
| **initial** | function returning `S` | required, read-only |
| **render** | function returning text | required, read-only |
| **apply** | `( state: Readonly<S>, action: string, fields: Readonly<Record<string, u…` | required, read-only |

## Behavior

### `websiteRequest(req, res)`

*Takes `req` (`IncomingMessage`) and `res` (`ServerResponse`); returns optional `URL`.*

- Sets `{ host, origin, referer }` to the request's headers.
- Sets the port to "" when the request's socket local port is 80, otherwise ``:${req.socket.localPort}``.
- Returns if the host is not `127.0.0.1${port}` and the host is not `localhost${port}`.
- Sets the base to ``http://${host}``.
- Calls `URL.parse(req.url ?? "/", base)`.
- Sets the source to `req.headers["sec-fetch-site"]`.
- Returns if the URL is missing or the URL's origin is not the base or `!req.url?.startsWith("/")` or the request's URL starts with "//" or the origin is set and the origin is not the base or `(refer…`.
- Calls `res.setHeader("cache-control", "no-store")`.
- Calls `res.setHeader("cross-origin-resource-policy", "same-origin")`.
- Calls `res.setHeader("referrer-policy", "same-origin")`.
- Calls `res.setHeader("x-content-type-options", "nosniff")`.
- Calls `res.setHeader("content-security-policy", [ "default-src 'none'", "style-src 'self'", "i…`.
- Returns the URL.

*Source: [website.ts:25–48](../../../../../packages/vibestack/src/emulate/website.ts#L25-L48)*

### `shell(title, body)`

*Takes `title` (text) and `body` (text); returns text.*

Returns ``<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content…`.

*Source: [website.ts:50–52](../../../../../packages/vibestack/src/emulate/website.ts#L50-L52)*

### `createWebsiteTwinServer(config)`

*Takes `config` (`WebsiteTwinServerConfig<S>`); asynchronously returns `RunningEmulator<S>`.*

```mermaid
flowchart TD
    s1(["createWebsiteTwinServer"])
    s2["parseWebsiteTwinCatalog({ version: 1, sites: …"]
    s1 --> s2
    s3["Set by ID"]
    s2 --> s3
    s4["Set default namespace"]
    s3 --> s4
    s5["Set routes"]
    s4 --> s5
    s6["For each site in catalog.sites"]
    s5 --> s6
    s7["Set assets"]
    s6 --> s7
    s8["Set types"]
    s7 --> s8
    s9["For each [name, body] in Object.entries(confi…"]
    s8 --> s9
    s10["Set pageFor(namespace)"]
    s9 --> s10
    s11["createEmulatorServer({ options: { port: confi…"]
    s10 --> s11
```

- Calls `parseWebsiteTwinCatalog({ version: 1, sites: config.sites.map((site) => ({ ...site, pat…`.
- Sets the by ID to `new Map(catalog.sites.map((site) => [site.id, site]))`.
- Sets the default namespace to ``${catalog.sites[0]!.id}:default``.
- Sets the routes to `new Map<string, WebsiteTwin>()`.
- Walks through each site in the catalog's sites:
  - Saves its path in the routes.
  - Walks through each suffix in `["/state", "/actions", "/reset"]`:
    - Saves `site.apiPath + suffix` in the routes.
- Sets the assets to `new Map<string, { body: Uint8Array; contentType: string }>()`.
- Sets the types to `new Map([ ["css", "text/css"], ["js", "text/javascript"], ["webp", "image/webp"], […`.
- Walks through each entry (`name` and `body`) in `Object.entries(config.assets ?? {})`:
  - Sets the extension to `/^\/assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.([a-z]+)$/.exec(name)?.[1]`.
  - Sets the content type to whether the extension exists and `types.get(extension)`.
  - Throws an error if the content type is missing.
  - Saves the name in the assets.
- Helper **`pageFor(namespace)`:**
  - Splits `namespace` on ":".
  - Looks up the ID in the by ID.
  - Throws an error ("Invalid twin namespace") if the site is missing or the run is not a website twin name or the namespace is not `${id}:${run}`.
  - Returns `{ site, run, url: `${site.path}?run=${run}` }`.
- Delegates to `createEmulatorServer({ options: { port: config.options?.port, maxBodyBytes: config.opti…`.

*Source: [website.ts:54–161](../../../../../packages/vibestack/src/emulate/website.ts#L54-L161)*
