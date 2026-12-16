# twins.ts

*Source: [packages/vibestack/src/emulate/twins.ts](../../../../../packages/vibestack/src/emulate/twins.ts) · TypeScript · rev `b72c0d18130a`*

## Overview

```mermaid
flowchart LR
    parseWebsiteTwinCatalog["parseWebsiteTwinCatalog"]
    WebsiteTwin["WebsiteTwin"]
    discoverWebsiteTwins["discoverWebsiteTwins"]
    loopbackOrigin["loopbackOrigin"]
    parseWebsiteTwinCatalog --> WebsiteTwin
    discoverWebsiteTwins --> loopbackOrigin
    discoverWebsiteTwins --> parseWebsiteTwinCatalog
```

## Data Shapes & Contracts

### `WebsiteTwin` *(Data Shape)* · [twins.ts:3–11](../../../../../packages/vibestack/src/emulate/twins.ts#L3-L11)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **id** | text | required, read-only |
| **title** | text | required, read-only |
| **path** | text | required, read-only |
| **apiPath** | text | required, read-only |
| **actions** | list of text | required, read-only |
| **readOnly** | yes/no flag | optional, read-only |
| **search** | `{ readonly label: string; readonly field: string }` | optional, read-only |

### `WebsiteTwinCatalog` *(Data Shape)* · [twins.ts:13–16](../../../../../packages/vibestack/src/emulate/twins.ts#L13-L16)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **version** | `1` | required, read-only |
| **sites** | list of `WebsiteTwin` | required, read-only |

### `WebsiteTwinTarget` *(Data Shape)* · [twins.ts:18–23](../../../../../packages/vibestack/src/emulate/twins.ts#L18-L23)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | required, read-only |
| **stateUrl** | text | required, read-only |
| **actionsUrl** | text | required, read-only |
| **resetUrl** | text | required, read-only |

### `WebsiteTwinDiscovery` *(Data Shape)* · [twins.ts:25–29](../../../../../packages/vibestack/src/emulate/twins.ts#L25-L29)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **origin** | text | required, read-only |
| **run** | text | required, read-only |
| **sites** | list of `WebsiteTwinTarget` | required, read-only |

### `WebsiteTwinOptions` *(Data Shape)* · [twins.ts:31–36](../../../../../packages/vibestack/src/emulate/twins.ts#L31-L36)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **baseUrl** | text | optional, read-only |
| **run** | text | optional, read-only |
| **site** | text | optional, read-only |
| **fetchImpl** | same type as `fetch` | optional, read-only |

## Behavior

### `isWebsiteTwinName(name)`

*Takes `name`; returns yes/no flag.*

Returns whether the name is a string and `/^[a-zA-Z0-9_-]{1,64}$/.test(name)`.

*Source: [twins.ts:38–39](../../../../../packages/vibestack/src/emulate/twins.ts#L38-L39)*

### `localPath(value, field)`

*Takes `value` and `field` (text); returns text.*

Throws an error if the value is not a string or the value does not start with "/" or the value starts with "//" or `/[\\?#%\s\p{Cc}]/u.test(value)` or `new URL(value, "http://1…`, then returns the value.

*Source: [twins.ts:41–50](../../../../../packages/vibestack/src/emulate/twins.ts#L41-L50)*

### `searchControl(value, field)`

*Takes `value` and `field` (text); returns optional `{ readonly label: string; readonly field: string; }`.*

Returns if the value is missing, throws an error if the value is missing or the value is not an object or `!("field" in value)` or the value's field is not a website twin name or `!("label" in value)` or `typeof value.label …`, and returns `{ label: value.label, field: value.field }`.

*Source: [twins.ts:52–61](../../../../../packages/vibestack/src/emulate/twins.ts#L52-L61)*

### `parseWebsiteTwinCatalog(raw)`

*Takes `raw`; returns `WebsiteTwinCatalog`.*

Throws an error ("Expected a version 1 twin catalog with a non-empty sites array") if the raw is missing or the raw is not an object or `!("version" in raw)` or the raw's version is not 1 or `!("sites" in raw)` or the raw's sites is not an array or `raw.sites.…`, sets the IDs to `new Set<string>()`, transforms each item of the raw's sites, and returns `{ version: 1, sites }`.

*Source: [twins.ts:63–102](../../../../../packages/vibestack/src/emulate/twins.ts#L63-L102)*

### `loopbackOrigin(baseUrl)`

*Takes `baseUrl` (text); returns text.*

Calls `URL.parse(baseUrl)`, throws an error if the URL is missing or `!["http:", "https:"].includes(url.protocol)` or `!["127.0.0.1", "[::1]", "localhost"].includes(url.hostname)` or `url.username` or `url.p…`, and returns the URL's origin.

*Source: [twins.ts:104–114](../../../../../packages/vibestack/src/emulate/twins.ts#L104-L114)*

### `discoverWebsiteTwins(options?)`

*Takes optional `options` (`WebsiteTwinOptions`); asynchronously returns `WebsiteTwinDiscovery`.*

```mermaid
flowchart TD
    s1(["discoverWebsiteTwins"])
    s2["Set configured"]
    s1 --> s2
    s3["loopbackOrigin(options.baseUrl ?? configured …"]
    s2 --> s3
    s4["Set run"]
    s3 --> s4
    s5{"the run is not a website twin name?"}
    s4 --> s5
    s6["Fail: an error (Twin run must contain 1–64 …"]
    s5 -- "Yes" --> s6
    s7{"the options' site is present and the option…?"}
    s5 --> s7
    s8["Fail: an error (Invalid twin site name)"]
    s7 -- "Yes" --> s8
    s9["Set URL"]
    s7 --> s9
    s10["(options.fetchImpl ?? fetch)(url, { signal: A…"]
    s9 --> s10
    s11{"the response's ok is missing or response.he…?"}
    s10 --> s11
    s12["response.body?.cancel()"]
    s11 -- "Yes" --> s12
    s13["readBoundedBytes(response, 1024 * 1024)"]
    s11 --> s13
    s14["Set raw"]
    s13 --> s14
    s15["Protected scope + error handlers"]
    s14 --> s15
    s16["parseWebsiteTwinCatalog(raw)"]
    s15 --> s16
    s17["Filters catalog.sites ((site) = options.site …"]
    s16 --> s17
    s18{"the sites is empty?"}
    s17 --> s18
    s19["Fail: an error (Unknown twin site ${options…"]
    s18 -- "Yes" --> s19
    s20(["Return { version: 1, origin, run, sites: s…"])
    s18 --> s20
```

- Sets the configured to nothing (`undefined`) when the process is a undefined, otherwise `process.env?.VIBESTACK_TWINS_URL`.
- Calls `loopbackOrigin(options.baseUrl ?? configured ?? "http://127.0.0.1:4319")`.
- Sets the run to options.run ?? "default.
- Throws an error ("Twin run must contain 1–64 letters, digits, underscores or hyphens") if the run is not a website twin name.
- Throws an error ("Invalid twin site name") if the options' site is present and the options' site is not a website twin name.
- Sets the URL to ``${origin}/api/catalog``.
- Awaits `(options.fetchImpl ?? fetch)(url, { signal: AbortSignal.timeout(5000), ...(options.run …`.
- When the response's ok is missing or `response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase()` is not "application/json":
  - Awaits `response.body?.cancel()`.
  - Throws an error (`Expected JSON from ${url}, received HTTP ${response.status}`).
- Awaits `readBoundedBytes(response, 1024 * 1024)`.
- Sets the raw to nothing (`undefined`).
- Tries to updates the raw to `JSON.parse(new TextDecoder().decode(content))`; if that fails, throws an error (`Invalid JSON from ${url}`).
- Calls `parseWebsiteTwinCatalog(raw)`.
- Filters the catalog's sites to items where the options' site is missing or its ID is `options…`.
- Throws an error (`Unknown twin site "${options.site}"`) if the sites is empty.
- Returns an object containing `version`, `origin`, and `sites`.

*Source: [twins.ts:116–162](../../../../../packages/vibestack/src/emulate/twins.ts#L116-L162)*
