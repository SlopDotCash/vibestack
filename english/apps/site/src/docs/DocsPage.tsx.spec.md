# DocsPage.tsx

*Source: [apps/site/src/docs/DocsPage.tsx](../../../../../apps/site/src/docs/DocsPage.tsx) · TypeScript · rev `86337acfb7ce`*

## Types & Contracts

- **`Part`** *(type)* — | { readonly kind: "block"; readonly block: Block } | { readonly kind: "figure"; readonly key: string; readonly Figure:… · [DocsPage.tsx:11–13](../../../../../apps/site/src/docs/DocsPage.tsx#L11-L13)

## Behavior

### `figureFor(key, statesFigure?)`

*Takes `key: `${DocFile}#${string}``, `statesFigure: ComponentType`.*

Returns `statesFigure` if `key` is "README.md#studio" and `statesFigure`, then returns `FIGURES[key]`.

*Source: [DocsPage.tsx:15–18](../../../../../apps/site/src/docs/DocsPage.tsx#L15-L18)*

### `partsOf(page, statesFigure?)`

*Takes `page: DocPage`, `statesFigure: ComponentType`; returns `Part[]`.*

- Calls `figureFor(`${page.file}#${page.slug}`, statesFigure)` (as `PageFigure`).
- Computes `parts` as `PageFigure ? [{ kind: "figure", key: page.slug, Figure: PageFigure }] : []`.
- Computes `figuredDepth` as `PageFigure ? 2 : null`.
- **For const block of page.blocks:**
  - **If** `block.kind` is "code" and `block.lang` is "mermaid":
    - Throws `Error` if `figuredDepth` is null.
    - Reads `continue;`.
  - Calls `parts.push({ kind: "block", block })`.
  - If `block.kind` is not "heading", reads `continue;`.
  - If `figuredDepth` is not null and `block.depth` is at most `figuredDepth`, updates `figuredDepth = null`.
  - Calls `figureFor(`${page.file}#${block.slug}`, statesFigure)` (as `Figure`).
  - **If** `Figure`:
    - Calls `parts.push({ kind: "figure", key: block.slug, Figure })`.
    - Updates `figuredDepth = block.depth`.
- Returns `parts`.

*Source: [DocsPage.tsx:20–39](../../../../../apps/site/src/docs/DocsPage.tsx#L20-L39)*

### `DocsNav({ current })`

*Takes `{ current }: { readonly current: DocPage | undefined }`.*

Returns `<nav aria-label="Docs" className="flex flex-col gap-6 text-sm"> {DOC_NAV_GROUPS.map((grou…`.

*Source: [DocsPage.tsx:41–88](../../../../../apps/site/src/docs/DocsPage.tsx#L41-L88)*

### `PageLink({ page, rel })`

*Takes `{ page, rel }: { readonly page: DocNavPage; readonly rel: "pre…`.*

Returns `<a href={page.path} rel={rel} className={cn( focusRing, "flex flex-col gap-1 rounded-lg b…`.

*Source: [DocsPage.tsx:90–105](../../../../../apps/site/src/docs/DocsPage.tsx#L90-L105)*

### `Article({ page, statesFigure })`

*Takes `{ page, statesFigure }: { readonly page: DocPage; readonly statesFigure…`.*

- Calls `DOC_NAV_ORDER.findIndex((item) => item.path === page.path)` (as `pageIndex`).
- Computes `previous` as `pageIndex > 0 ? DOC_NAV_ORDER[pageIndex - 1] : undefined`.
- Computes `next` as `pageIndex >= 0 ? DOC_NAV_ORDER[pageIndex + 1] : undefined`.
- Calls `partsOf(page, statesFigure)` (as `parts`).
- Returns `<> <article className="flex max-w-3xl flex-col gap-5"> <h1 className="text-3xl font-bold …`.

*Source: [DocsPage.tsx:107–135](../../../../../apps/site/src/docs/DocsPage.tsx#L107-L135)*

### `NotFound()`

Returns `<div className="flex flex-col items-start gap-4 py-16"> <h1 className="text-3xl font-bold…`.

*Source: [DocsPage.tsx:137–153](../../../../../apps/site/src/docs/DocsPage.tsx#L137-L153)*

### `DocsPage({ pathname, pages, statesFigure…)`

*Takes `{ pathname, pages, statesFigure…: { readonly pathname: string; readonly pages: re…`.*

- Calls `useState(false)` (as `[navOpen, setNavOpen]`).
- Calls `pathname.replace(/\/+$/, "")` (as `normalized`).
- Calls `pages.find((candidate) => encodeURI(candidate.path) === normalized)` (as `page`).
- Computes `inDocs` as `pathname === "/docs" || pathname.startsWith("/docs/")`.
- Returns `<div className="flex min-h-dvh flex-col bg-background text-foreground"> <SiteHeader inDoc…`.

*Source: [DocsPage.tsx:155–200](../../../../../apps/site/src/docs/DocsPage.tsx#L155-L200)*
