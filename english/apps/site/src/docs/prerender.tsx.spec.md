# prerender.tsx

*Source: [apps/site/src/docs/prerender.tsx](../../../../../apps/site/src/docs/prerender.tsx) · TypeScript · rev `ed3ab48d77e2`*

## Types & Contracts

- **`PrerenderedPage`** *(interface)* — readonly `path: string`, readonly `file: string`, readonly `html: string` · [prerender.tsx:9–13](../../../../../apps/site/src/docs/prerender.tsx#L9-L13)
- **`RoutePreloads`** *(interface)* — readonly `home?: readonly string[]`, readonly `docs?: readonly string[]`, readonly `docFiles?: Readonly<Partial<Record<DocPage["file"], readonly string[]>>>`, readonly `studioDoc?: readonly string[]` · [prerender.tsx:15–20](../../../../../apps/site/src/docs/prerender.tsx#L15-L20)

## Behavior

### `escapeHtml(text)`

*Takes `text` (`string`); returns `string`.*

Delegates to `text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAl…`.

*Source: [prerender.tsx:25](../../../../../apps/site/src/docs/prerender.tsx#L25)*

### `descriptionOf(page)`

*Takes `page` (`DocPage`); returns `string | undefined`.*

Finds the entry in the page's blocks whose kind matches "paragraph", sets the text to whether the first's kind is `"paragraph" ? plainText(first.children).replace(/\s+/g, " ").trim()…`, and returns nothing (`undefined`) when the text is missing, otherwise returns whether the text's length is at most `DESCRIPTION_LENGTH ? text : `${text.slice(0, DESCRIPTION_LENGTH - 1).trimE…`.

*Source: [prerender.tsx:27–32](../../../../../apps/site/src/docs/prerender.tsx#L27-L32)*

### `replaced(html, pattern, value)`

*Takes `html` (`string`), `pattern` (`RegExp`), and `value` (`string`); returns `string`.*

Throws an error if `!pattern.test(html)`, then delegates to `html.replace(pattern, (_, before: string) => `${before}${value}`)`.

*Source: [prerender.tsx:34–37](../../../../../apps/site/src/docs/prerender.tsx#L34-L37)*

### `withPreloads(html, preloads)`

*Takes `html` (`string`) and `preloads` (`readonly string[] | undefined`); returns `string`.*

Returns the html if the preloads is missing or the preloads is empty, calls `preloads .filter((href) => !html.includes(`href="${href}"`)) .map((href) => ` <link rel…`, returns the html if the tags is missing, and delegates to `html.replace("</head>", `${tags}\n </head>`)`.

*Source: [prerender.tsx:39–47](../../../../../apps/site/src/docs/prerender.tsx#L39-L47)*

### `withBody(html, route, body)`

*Takes `html` (`string`), `route` (`RouteKind | "not-found"`), and `body` (`string`); returns `string`.*

Sets the pattern to whether `/<div id="root"><\/div>/`, throws an error ('index.html has no <div id="root"></div> to prerender into') if `!pattern.test(html)`, and delegates to `html.replace(pattern, `<div id="root" data-route="${route}">${body}</div>`)`.

*Source: [prerender.tsx:49–53](../../../../../apps/site/src/docs/prerender.tsx#L49-L53)*

### `documentOf(template, page, body, preloads?)`

*Takes `template` (`string`), `page` (`DocPage`), `body` (`string`), and optional `preloads` (`readonly string[]`); returns `string`.*

- Calls `escapeHtml(`${page.label} · Vibestack docs`)`.
- Calls `escapeHtml(`${ORIGIN}${encodeURI(page.path)}`)`.
- Calls `descriptionOf(page)`.
- Sets the head to whether `[ [/(<title>)[^<]*(?=<\/title>)/, title], [/(<link rel="canonical" href=")[^"]*/, u…`.
- Calls `head.reduce((html, [pattern, value]) => (value === undefined ? html : replaced(html, pa…`.
- Delegates to `withBody(withPreloads(withHead, preloads), "docs", body)`.

*Source: [prerender.tsx:55–71](../../../../../apps/site/src/docs/prerender.tsx#L55-L71)*

### `prerenderHome(template, preloads?)`

*Takes `template` (`string`) and optional `preloads` (`readonly string[]`); returns `PrerenderedPage`.*

Returns `{ path: "/", file: "index.html", html: withBody(withPreloads(template, preloads), "home",…`.

*Source: [prerender.tsx:73–79](../../../../../apps/site/src/docs/prerender.tsx#L73-L79)*

### `prerenderDocs(template, preloads?)`

*Takes `template` (`string`) and optional `preloads` (`RoutePreloads`); returns `readonly PrerenderedPage[]`.*

Delegates to `DOC_PAGES.map((page) => { const filePreloads = preloads?.docFiles?.[page.file] ?? []; c…`.

*Source: [prerender.tsx:81–100](../../../../../apps/site/src/docs/prerender.tsx#L81-L100)*

### `prerenderNotFound(template, preloads?)`

*Takes `template` (`string`) and optional `preloads` (`readonly string[]`); returns `PrerenderedPage`.*

Calls `replaced(template, /(<title>)[^<]*(?=<\/title>)/, "Not found · Vibestack")`, then returns `{ path: "/404", file: "404.html", html: withBody(withPreloads(titled, preloads), "not-fou…`.

*Source: [prerender.tsx:102–109](../../../../../apps/site/src/docs/prerender.tsx#L102-L109)*

### `prerenderSite(template, preloads?)`

*Takes `template` (`string`) and optional `preloads` (`RoutePreloads`); returns `readonly PrerenderedPage[]`.*

Returns `[prerenderHome(template, preloads?.home), ...prerenderDocs(template, preloads), prerender…`.

*Source: [prerender.tsx:111–113](../../../../../apps/site/src/docs/prerender.tsx#L111-L113)*
