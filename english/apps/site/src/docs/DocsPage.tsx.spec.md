# Module Specification: `DocsPage.tsx`

- **Source:** `apps/site/src/docs/DocsPage.tsx` (TypeScript, rev `86337acfb7ce`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Part` | \| { readonly kind: "block"; readonly block: Block } \| { readonly kind: "figure"; readonly key: string; readonly Figure:… | `DocsPage.tsx:L11-L13` |

## Behaviors

### `figureFor` (function)

- **Inputs:** `key: `${DocFile}#${string}``, `statesFigure?: ComponentType`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `key === "README.md#studio" && statesFigure`:
   1. Returns `statesFigure`.
2. Returns `FIGURES[key]`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L15-L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:15-18` (offsets `628..830`, hash `a0c3d88a5e78`)

</details>

### `partsOf` (function)

- **Inputs:** `page: DocPage`, `statesFigure?: ComponentType`
- **Contract (declared/inferred):** Returns `Part[]`

**Execution sequence:**
1. Stores as `PageFigure`: Calls `figureFor(`${page.file}#${page.slug}`, statesFigure)`.
2. Sets `parts` to `PageFigure ? [{ kind: "figure", key: page.slug, Figure: PageFigure }] : []`.
3. Sets `figuredDepth` to `PageFigure ? 2 : null`.
4. **Loops (for-of)** over `const block of page.blocks`:
   1. **If** `block.kind === "code" && block.lang === "mermaid"`:
      1. **If** `figuredDepth === null`:
         1. **Throws** `new Error(`${page.path} has a Mermaid diagram under no heading of FIGURES, whic…`.
      2. **[Opaque expression]** `continue;` (`DocsPage.tsx:L27`).
   2. Calls `parts.push({ kind: "block", block })`.
   3. **If** `block.kind !== "heading"`:
      1. **[Opaque expression]** `continue;` (`DocsPage.tsx:L30`).
   4. **If** `figuredDepth !== null && block.depth <= figuredDepth`:
      1. Mutates state: figuredDepth = null.
   5. Stores as `Figure`: Calls `figureFor(`${page.file}#${block.slug}`, statesFigure)`.
   6. **If** `Figure`:
      1. Calls `parts.push({ kind: "figure", key: block.slug, Figure })`.
      2. Mutates state: figuredDepth = block.depth.
5. Returns `parts`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L20-L39`, status: explained)</summary>

- Raw return type: `Part[]`
- Source span: `apps/site/src/docs/DocsPage.tsx:20-39` (offsets `832..1800`, hash `05ac6eccc9a3`)

</details>

### `DocsNav` (function)

- **Inputs:** `{ current }: { readonly current: DocPage | undefined }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<nav aria-label="Docs" className="flex flex-col gap-6 text-sm"> {DOC_NAV_GROUPS.map((grou…`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L41-L88`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:41-88` (offsets `1802..3773`, hash `1e338aecfe7d`)

</details>

### `PageLink` (function)

- **Inputs:** `{ page, rel }: { readonly page: DocNavPage; readonly rel: "pre…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<a href={page.path} rel={rel} className={cn( focusRing, "flex flex-col gap-1 rounded-lg b…`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L90-L105`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:90-105` (offsets `3775..4371`, hash `2eb4686061fc`)

</details>

### `Article` (function)

- **Inputs:** `{ page, statesFigure }: { readonly page: DocPage; readonly statesFigure…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `pageIndex`: Calls `DOC_NAV_ORDER.findIndex((item) => item.path === page.path)`.
2. Sets `previous` to `pageIndex > 0 ? DOC_NAV_ORDER[pageIndex - 1] : undefined`.
3. Sets `next` to `pageIndex >= 0 ? DOC_NAV_ORDER[pageIndex + 1] : undefined`.
4. Stores as `parts`: Calls `partsOf(page, statesFigure)`.
5. Returns `<> <article className="flex max-w-3xl flex-col gap-5"> <h1 className="text-3xl font-bold …`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L107-L135`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:107-135` (offsets `4373..5641`, hash `a9ec808453f6`)

</details>

### `NotFound` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="flex flex-col items-start gap-4 py-16"> <h1 className="text-3xl font-bold…`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L137-L153`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:137-153` (offsets `5643..6221`, hash `f3ad8e9ae337`)

</details>

### `DocsPage` (exported function)

- **Inputs:** `{ pathname, pages, statesFigure…: { readonly pathname: string; readonly pages: re…`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `[navOpen, setNavOpen]`: Calls `useState(false)`.
2. Stores as `normalized`: Calls `pathname.replace(/\/+$/, "")`.
3. Stores as `page`: Calls `pages.find((candidate) => encodeURI(candidate.path) === normalized)`.
4. Sets `inDocs` to `pathname === "/docs" || pathname.startsWith("/docs/")`.
5. Returns `<div className="flex min-h-dvh flex-col bg-background text-foreground"> <SiteHeader inDoc…`.

<details>
<summary>Details & Provenance (`DocsPage.tsx:L155-L200`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/docs/DocsPage.tsx:155-200` (offsets `6223..8219`, hash `789e25787c37`)

</details>
