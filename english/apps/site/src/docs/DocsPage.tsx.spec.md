# DocsPage.tsx

*Source: [apps/site/src/docs/DocsPage.tsx](../../../../../apps/site/src/docs/DocsPage.tsx) · TypeScript · rev `86337acfb7ce`*

## Types & Contracts

- **`Part`** *(type)* — { readonly kind: "block"; readonly block: Block } | { readonly kind: "figure"; readonly key: string; readonly Figure: ComponentType } · [DocsPage.tsx:11–13](../../../../../apps/site/src/docs/DocsPage.tsx#L11-L13)

## Behavior

### `figureFor(key, statesFigure?)`

*Takes `key` (`` `${DocFile}#${string}` ``) and optional `statesFigure` (`ComponentType`).*

Returns `statesFigure` if `key` is "README.md#studio" and `statesFigure`, then returns `FIGURES[key]`.

*Source: [DocsPage.tsx:15–18](../../../../../apps/site/src/docs/DocsPage.tsx#L15-L18)*

### `partsOf(page, statesFigure?)`

*Takes `page` (`DocPage`) and optional `statesFigure` (`ComponentType`); returns `Part[]`.*

- Calls `figureFor(`${page.file}#${page.slug}`, statesFigure)` (as `PageFigure`).
- Sets `parts` to `[{ kind: "figure", key: page.slug, Figure: PageFigure }]` when `PageFigure`, otherwise `[]`.
- Sets `figuredDepth` to `2` when `PageFigure`, otherwise `null`.
- **For each `block` in `page.blocks`:**
  - **If** `block.kind` is "code" and `block.lang` is "mermaid":
    - Throws `Error` if `figuredDepth` is null.
    - Skips to the next iteration.
  - Appends `{ kind: "block", block }` to `parts`.
  - If `block.kind` is not "heading", skips to the next iteration.
  - If `figuredDepth` is not null and `block.depth` is at most `figuredDepth`, updates `figuredDepth = null`.
  - Calls `figureFor(`${page.file}#${block.slug}`, statesFigure)` (as `Figure`).
  - **If** `Figure`:
    - Appends `{ kind: "figure", key: block.slug, Figure }` to `parts`.
    - Updates `figuredDepth = block.depth`.
- Returns `parts`.

*Source: [DocsPage.tsx:20–39](../../../../../apps/site/src/docs/DocsPage.tsx#L20-L39)*

### `DocsNav(current)`

*Accepts props `current` (`DocPage | undefined`).*

Renders a "Docs" navigation block (`<nav>`), iterating over `DOC_NAV_GROUPS`, `group.pages`, and `page.sections`.

*Source: [DocsPage.tsx:41–88](../../../../../apps/site/src/docs/DocsPage.tsx#L41-L88)*

### `PageLink(page, rel)`

*Accepts props `page` (`DocNavPage`) and `rel` (`"prev" | "next"`).*

Renders a link (`<a>` to `page.path`), with conditional content.

*Source: [DocsPage.tsx:90–105](../../../../../apps/site/src/docs/DocsPage.tsx#L90-L105)*

### `Article(page, statesFigure?)`

*Accepts props `page` (`DocPage`) and optional `statesFigure` (`ComponentType`).*

- Finds the index in `DOC_NAV_ORDER` ((item) => item.path === page.path) (as `pageIndex`).
- Sets `previous` to `DOC_NAV_ORDER[pageIndex - 1]` when `pageIndex` exceeds `0`, otherwise `undefined`.
- Sets `next` to `DOC_NAV_ORDER[pageIndex + 1]` when `pageIndex` is at least `0`, otherwise `undefined`.
- Calls `partsOf(page, statesFigure)` (as `parts`).
- Renders an `<article>` view, composed of `<Inlines>`, `<MarkdownBlock>`, `<PageLink>`, iterating over `parts`.

*Source: [DocsPage.tsx:107–135](../../../../../apps/site/src/docs/DocsPage.tsx#L107-L135)*

### `NotFound()`

Renders a `<div>` view.

*Source: [DocsPage.tsx:137–153](../../../../../apps/site/src/docs/DocsPage.tsx#L137-L153)*

### `DocsPage(pathname, pages, statesFigure?)`

*Accepts props `pathname` (`string`), `pages` (`readonly DocPage[]`), and optional `statesFigure` (`ComponentType`).*

- Tracks UI state `navOpen` (initially `false`).
- Calls `pathname.replace(/\/+$/, "")` (as `normalized`).
- Finds the matching item in `pages` ((candidate) => encodeURI(candidate.path) === normalized) (as `page`).
- Sets `inDocs` to `pathname === "/docs" || pathname.startsWith("/docs/")`.
- Renders a `<div>` view, composed of `<SiteHeader>`, `<DocsNav>`, `<Article>`, `<NotFound>`, `<StackFooter>`.

*Source: [DocsPage.tsx:155–200](../../../../../apps/site/src/docs/DocsPage.tsx#L155-L200)*
