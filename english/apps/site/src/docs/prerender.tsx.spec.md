# prerender.tsx

*Source: [apps/site/src/docs/prerender.tsx](../../../../../apps/site/src/docs/prerender.tsx) · TypeScript · rev `ed3ab48d77e2`*

## Overview

```mermaid
flowchart LR
    withPreloads["withPreloads"]
    escapeHtml["escapeHtml"]
    documentOf["documentOf"]
    descriptionOf["descriptionOf"]
    replaced["replaced"]
    withBody["withBody"]
    prerenderNotFound["prerenderNotFound"]
    withPreloads --> escapeHtml
    documentOf --> escapeHtml
    documentOf --> descriptionOf
    documentOf --> replaced
    documentOf --> withPreloads
    documentOf --> withBody
    prerenderNotFound --> replaced
```

## Data Shapes & Contracts

### `PrerenderedPage` *(Data Shape)* · [prerender.tsx:9–13](../../../../../apps/site/src/docs/prerender.tsx#L9-L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required, read-only |
| **file** | text | required, read-only |
| **html** | text | required, read-only |

### `RoutePreloads` *(Data Shape)* · [prerender.tsx:15–20](../../../../../apps/site/src/docs/prerender.tsx#L15-L20)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **home** | list of text | optional, read-only |
| **docs** | list of text | optional, read-only |
| **docFiles** | `Readonly<Partial<Record<DocPage["file"], readonly string[]>>>` | optional, read-only |
| **studioDoc** | list of text | optional, read-only |

## Behavior

### `escapeHtml(text)`

*Takes `text` (text); returns text.*

Delegates to `text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAl…`.

*Source: [prerender.tsx:25](../../../../../apps/site/src/docs/prerender.tsx#L25)*

### `descriptionOf(page)`

*Takes `page` (`DocPage`); returns optional text.*

Finds the entry in the page's blocks whose kind matches "paragraph", sets the text to whether the first's kind is `"paragraph" ? plainText(first.children).replace(/\s+/g, " ").trim()…`, and returns nothing (`undefined`) when the text is missing, otherwise returns whether the text's length is at most `DESCRIPTION_LENGTH ? text : `${text.slice(0, DESCRIPTION_LENGTH - 1).trimE…`.

*Source: [prerender.tsx:27–32](../../../../../apps/site/src/docs/prerender.tsx#L27-L32)*

### `replaced(html, pattern, value)`

*Takes `html` (text), `pattern` (`RegExp`), and `value` (text); returns text.*

Throws an error if `!pattern.test(html)`, then delegates to `html.replace(pattern, (_, before: string) => `${before}${value}`)`.

*Source: [prerender.tsx:34–37](../../../../../apps/site/src/docs/prerender.tsx#L34-L37)*

### `withPreloads(html, preloads)`

*Takes `html` (text) and `preloads` (optional list of text); returns text.*

Returns the html if the preloads is missing or the preloads is empty, joins `preloads
    .filter((href) => !html.includes(`href="${href}"`))
    .map((href) => `    <link rel="modulepreload" crossorigin href="${escapeHtml(href)}" />`)` with "\n", returns the html if the tags is missing, and delegates to `html.replace("</head>", `${tags}\n </head>`)`.

*Source: [prerender.tsx:39–47](../../../../../apps/site/src/docs/prerender.tsx#L39-L47)*

### `withBody(html, route, body)`

*Takes `html` (text), `route` (`RouteKind` or `"not-found"`), and `body` (text); returns text.*

Sets the pattern to `/<div id="root"><\/div>/`, throws an error ('index.html has no <div id="root"></div> to prerender into') if `!pattern.test(html)`, and delegates to `html.replace(pattern, `<div id="root" data-route="${route}">${body}</div>`)`.

*Source: [prerender.tsx:49–53](../../../../../apps/site/src/docs/prerender.tsx#L49-L53)*

### `documentOf(template, page, body, preloads?)`

*Takes `template` (text), `page` (`DocPage`), `body` (text), and optional `preloads` (list of text); returns text.*

- Calls `escapeHtml(`${page.label} · Vibestack docs`)`.
- Calls `escapeHtml(`${ORIGIN}${encodeURI(page.path)}`)`.
- Calls `descriptionOf(page)`.
- Sets the head to `[ [/(<title>)[^<]*(?=<\/title>)/, title], [/(<link rel="canonical" href=")[^"]*/, u…`.
- Calls `head.reduce((html, [pattern, value]) => (value === undefined ? html : replaced(html, pa…`.
- Delegates to `withBody(withPreloads(withHead, preloads), "docs", body)`.

*Source: [prerender.tsx:55–71](../../../../../apps/site/src/docs/prerender.tsx#L55-L71)*

### `prerenderHome(template, preloads?)`

*Takes `template` (text) and optional `preloads` (list of text); returns `PrerenderedPage`.*

Returns an object containing `path`, `file`, and `html`.

*Source: [prerender.tsx:73–79](../../../../../apps/site/src/docs/prerender.tsx#L73-L79)*

### `prerenderDocs(template, preloads?)`

*Takes `template` (text) and optional `preloads` (`RoutePreloads`); returns list of `PrerenderedPage`.*

Transforms each item of the doc pages (`DOC_PAGES`).

*Source: [prerender.tsx:81–100](../../../../../apps/site/src/docs/prerender.tsx#L81-L100)*

### `prerenderNotFound(template, preloads?)`

*Takes `template` (text) and optional `preloads` (list of text); returns `PrerenderedPage`.*

Calls `replaced(template, /(<title>)[^<]*(?=<\/title>)/, "Not found · Vibestack")`, then returns an object containing `path`, `file`, and `html`.

*Source: [prerender.tsx:102–109](../../../../../apps/site/src/docs/prerender.tsx#L102-L109)*

### `prerenderSite(template, preloads?)`

*Takes `template` (text) and optional `preloads` (`RoutePreloads`); returns list of `PrerenderedPage`.*

Returns `[prerenderHome(template, preloads?.home), ...prerenderDocs(template, preloads), prerender…`.

*Source: [prerender.tsx:111–113](../../../../../apps/site/src/docs/prerender.tsx#L111-L113)*
