# Module Specification: `prerender.tsx`

- **Source:** `apps/site/src/docs/prerender.tsx` (TypeScript, rev `ed3ab48d77e2`)
- **Coverage:** 14 explained · 0 partial · 0 opaque (14 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PrerenderedPage` | readonly `path: string`, readonly `file: string`, readonly `html: string` | `prerender.tsx:L9-L13` |
| export interface | `RoutePreloads` | readonly `home?: readonly string[]`, readonly `docs?: readonly string[]`, readonly `docFiles?: Readonly<Partial<Record<DocPage["file"], readonly string[]>>>`, readonly `studioDoc?: readonly string[]` | `prerender.tsx:L15-L20` |

## Behaviors

### `escapeHtml` (function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAl…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L25`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/prerender.tsx:25-25` (offsets `746..887`, hash `935bf2be20a1`)

</details>

### `descriptionOf` (function)

- **Inputs:** `page: DocPage`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `first`: Calls `page.blocks.find((block) => block.kind === "paragraph")`.
2. Sets `text` to `first?.kind === "paragraph" ? plainText(first.children).replace(/\s+/g, " ").trim()…`.
3. **If** `!text`:
   1. Returns `undefined`.
4. Returns `text.length <= DESCRIPTION_LENGTH ? text : `${text.slice(0, DESCRIPTION_LENGTH - 1).trimE…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L27-L32`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `apps/site/src/docs/prerender.tsx:27-32` (offsets `889..1266`, hash `3541a12925d9`)

</details>

### `replaced` (function)

- **Inputs:** `html: string`, `pattern: RegExp`, `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!pattern.test(html)`:
   1. **Throws** `new Error(`index.html has nothing matching ${String(pattern)} to prerender into…`.
2. Returns result of: Calls `html.replace(pattern, (_, before: string) => `${before}${value}`)`.

<details>
<summary>Details & Provenance (`prerender.tsx:L34-L37`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/prerender.tsx:34-37` (offsets `1268..1535`, hash `31bbc9e4a673`)

</details>

### `withPreloads` (function)

- **Inputs:** `html: string`, `preloads: readonly string[] | undefined`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `!preloads || preloads.length === 0`:
   1. Returns `html`.
2. Stores as `tags`: Calls `preloads .filter((href) => !html.includes(`href="${href}"`)) .map((href) => ` <link rel…`.
3. **If** `!tags`:
   1. Returns `html`.
4. Returns result of: Calls `html.replace("</head>", `${tags}\n </head>`)`.

<details>
<summary>Details & Provenance (`prerender.tsx:L39-L47`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/prerender.tsx:39-47` (offsets `1537..1953`, hash `1d6c52f3122a`)

</details>

### `withBody` (function)

- **Inputs:** `html: string`, `route: RouteKind | "not-found"`, `body: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `pattern` to `/<div id="root"><\/div>/`.
2. **If** `!pattern.test(html)`:
   1. **Throws** `new Error('index.html has no <div id="root"></div> to prerender into')`.
3. Returns result of: Calls `html.replace(pattern, `<div id="root" data-route="${route}">${body}</div>`)`.

<details>
<summary>Details & Provenance (`prerender.tsx:L49-L53`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/prerender.tsx:49-53` (offsets `1955..2279`, hash `34b29a3cfaf4`)

</details>

### `documentOf` (function)

- **Inputs:** `template: string`, `page: DocPage`, `body: string`, `preloads?: readonly string[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `title`: Calls `escapeHtml(`${page.label} · Vibestack docs`)`.
2. Stores as `url`: Calls `escapeHtml(`${ORIGIN}${encodeURI(page.path)}`)`.
3. Stores as `description`: Calls `descriptionOf(page)`.
4. Sets `head` to `[ [/(<title>)[^<]*(?=<\/title>)/, title], [/(<link rel="canonical" href=")[^"]*/, u…`.
5. Stores as `withHead`: Calls `head.reduce((html, [pattern, value]) => (value === undefined ? html : replaced(html, pa…`.
6. Returns result of: Calls `withBody(withPreloads(withHead, preloads), "docs", body)`.

<details>
<summary>Details & Provenance (`prerender.tsx:L55-L71`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/prerender.tsx:55-71` (offsets `2281..3374`, hash `752a842a2204`)

</details>

### `prerenderHome` (exported function)

- **Inputs:** `template: string`, `preloads?: readonly string[]`
- **Contract (declared/inferred):** Returns `PrerenderedPage`

**Execution sequence:**
1. Returns `{ path: "/", file: "index.html", html: withBody(withPreloads(template, preloads), "home",…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L73-L79`, status: explained)</summary>

- Raw return type: `PrerenderedPage`
- Source span: `apps/site/src/docs/prerender.tsx:73-79` (offsets `3376..3616`, hash `da913554d7ca`)

</details>

### `prerenderDocs` (exported function)

- **Inputs:** `template: string`, `preloads?: RoutePreloads`
- **Contract (declared/inferred):** Returns `readonly PrerenderedPage[]`

**Execution sequence:**
1. Returns result of: Calls `DOC_PAGES.map((page) => { const filePreloads = preloads?.docFiles?.[page.file] ?? []; c…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L81-L100`, status: explained)</summary>

- Raw return type: `readonly PrerenderedPage[]`
- Source span: `apps/site/src/docs/prerender.tsx:81-100` (offsets `3618..4305`, hash `3ccfb9e3ff9b`)

</details>

### `prerenderNotFound` (exported function)

- **Inputs:** `template: string`, `preloads?: readonly string[]`
- **Contract (declared/inferred):** Returns `PrerenderedPage`

**Execution sequence:**
1. Stores as `titled`: Calls `replaced(template, /(<title>)[^<]*(?=<\/title>)/, "Not found · Vibestack")`.
2. Returns `{ path: "/404", file: "404.html", html: withBody(withPreloads(titled, preloads), "not-fou…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L102-L109`, status: explained)</summary>

- Raw return type: `PrerenderedPage`
- Source span: `apps/site/src/docs/prerender.tsx:102-109` (offsets `4307..4687`, hash `e196667c12a2`)

</details>

### `prerenderSite` (exported function)

- **Inputs:** `template: string`, `preloads?: RoutePreloads`
- **Contract (declared/inferred):** Returns `readonly PrerenderedPage[]`

**Execution sequence:**
1. Returns `[prerenderHome(template, preloads?.home), ...prerenderDocs(template, preloads), prerender…`.

<details>
<summary>Details & Provenance (`prerender.tsx:L111-L113`, status: explained)</summary>

- Raw return type: `readonly PrerenderedPage[]`
- Source span: `apps/site/src/docs/prerender.tsx:111-113` (offsets `4689..4929`, hash `7b59a6e01f81`)

</details>
