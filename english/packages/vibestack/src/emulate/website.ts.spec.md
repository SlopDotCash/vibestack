# Module Specification: `website.ts`

- **Source:** `packages/vibestack/src/emulate/website.ts` (TypeScript, rev `fa53c3af0af4`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `WebsiteTwinPage` | readonly `site: WebsiteTwin`, readonly `run: string`, readonly `url: string` | `website.ts:L8-L12` |
| export interface | `WebsiteTwinServerConfig` | readonly `sites: readonly Pick<WebsiteTwin, "id" \| "title" \| "actions" \| "search">[]`, readonly `options?: Pick<EmulatorOptions, "port" \| "maxBodyBytes" \| "maxNamespaces" \| "maxR…`, readonly `assets?: Readonly<Record<string, string \| Uint8Array>>`, readonly `initial: (page: WebsiteTwinPage) => S`, readonly `render: (state: Readonly<S>, page: WebsiteTwinPage) => string`, readonly `apply: ( state: Readonly<S>, action: string, fields: Readonly<Record<string, u…` | `website.ts:L14-L23` |

## Behaviors

### `websiteRequest` (function)

- **Inputs:** `req: IncomingMessage`, `res: ServerResponse`
- **Contract (declared/inferred):** Returns `URL | undefined`

**Execution sequence:**
1. Sets `{ host, origin, referer }` to `req.headers`.
2. Sets `port` to `req.socket.localPort === 80 ? "" : `:${req.socket.localPort}``.
3. **If** `host !== `127.0.0.1${port}` && host !== `localhost${port}``:
   1. Returns `void`.
4. Sets `base` to ``http://${host}``.
5. Stores as `url`: Calls `URL.parse(req.url ?? "/", base)`.
6. Sets `source` to `req.headers["sec-fetch-site"]`.
7. **If** `!url || url.origin !== base || !req.url?.startsWith("/") || req.url.startsWith(…`:
   1. Returns `void`.
8. Calls `res.setHeader("cache-control", "no-store")`.
9. Calls `res.setHeader("cross-origin-resource-policy", "same-origin")`.
10. Calls `res.setHeader("referrer-policy", "same-origin")`.
11. Calls `res.setHeader("x-content-type-options", "nosniff")`.
12. Calls `res.setHeader("content-security-policy", [ "default-src 'none'", "style-src 'self'", "i…`.
13. Returns `url`.

<details>
<summary>Details & Provenance (`website.ts:L25-L48`, status: explained)</summary>

- Raw return type: `URL | undefined`
- Source span: `packages/vibestack/src/emulate/website.ts:25-48` (offsets `1037..2309`, hash `0d0d12bb598e`)

</details>

### `shell` (function)

- **Inputs:** `title: string`, `body: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content…`.

<details>
<summary>Details & Provenance (`website.ts:L50-L52`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/emulate/website.ts:50-52` (offsets `2311..2630`, hash `7e8c1dab48de`)

</details>

### `createWebsiteTwinServer` (exported function)

- **Inputs:** `config: WebsiteTwinServerConfig<S>`
- **Contract (declared/inferred):** Asynchronously returns `Promise<RunningEmulator<S>>`

**Execution sequence:**
1. Stores as `catalog`: Calls `parseWebsiteTwinCatalog({ version: 1, sites: config.sites.map((site) => ({ ...site, pat…`.
2. Sets `byId` to `new Map(catalog.sites.map((site) => [site.id, site]))`.
3. Sets `defaultNamespace` to ``${catalog.sites[0]!.id}:default``.
4. Sets `routes` to `new Map<string, WebsiteTwin>()`.
5. **Loops (for-of)** over `const site of catalog.sites`:
   1. Mutates state: Stores `site.path` → `site` in `routes`.
   2. **Loops (for-of)** over `const suffix of ["/state", "/actions", "/reset"]`:
      1. Mutates state: Stores `site.apiPath + suffix` → `site` in `routes`.
6. Sets `assets` to `new Map<string, { body: Uint8Array; contentType: string }>()`.
7. Sets `types` to `new Map([ ["css", "text/css"], ["js", "text/javascript"], ["webp", "image/webp"], […`.
8. **Loops (for-of)** over `const [name, body] of Object.entries(config.assets ?? {})`:
   1. Sets `extension` to `/^\/assets\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.([a-z]+)$/.exec(name)?.[1]`.
   2. Sets `contentType` to `extension && types.get(extension)`.
   3. **If** `!contentType`:
      1. **Throws** `new Error("Twin assets need an explicit filename under /assets/ with a supporte…`.
   4. Mutates state: Stores `name` → `{ body: typeof body === "string" ? Buffer.from(…` in `assets`.
9. **Defines helper** `pageFor(namespace)`:
   1. Stores as `[id, run]`: Calls `namespace.split(":")`.
   2. Stores as `site`: Calls `byId.get(id)`.
   3. **If** `!site || !isWebsiteTwinName(run) || namespace !== `${id}:${run}``:
      1. **Throws** `new Error("Invalid twin namespace")`.
   4. Returns `{ site, run, url: `${site.path}?run=${run}` }`.
10. Returns result of: Calls `createEmulatorServer({ options: { port: config.options?.port, maxBodyBytes: config.opti…`.

<details>
<summary>Details & Provenance (`website.ts:L54-L161`, status: explained)</summary>

- Raw return type: `Promise<RunningEmulator<S>>`
- Source span: `packages/vibestack/src/emulate/website.ts:54-161` (offsets `2632..8018`, hash `b367329c6e30`)

</details>
