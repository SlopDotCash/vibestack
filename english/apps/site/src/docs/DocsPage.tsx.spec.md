# DocsPage.tsx

*Source: [apps/site/src/docs/DocsPage.tsx](../../../../../apps/site/src/docs/DocsPage.tsx) · TypeScript · rev `86337acfb7ce`*

## Overview

```mermaid
flowchart LR
    partsOf["partsOf"]
    figureFor["figureFor"]
    Article["Article"]
    PageLink["PageLink"]
    DocsPage["DocsPage"]
    DocsNav["DocsNav"]
    NotFound["NotFound"]
    partsOf --> figureFor
    Article --> partsOf
    Article --> PageLink
    DocsPage --> DocsNav
    DocsPage --> Article
    DocsPage --> NotFound
```

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Part`** | type | `{ readonly kind: "block"; readonly block: Block } \| { readonly kind: "figure"; readonly key: string; readonly Figure: ComponentType }` | [DocsPage.tsx:11–13](../../../../../apps/site/src/docs/DocsPage.tsx#L11-L13) |

## Behavior

### `figureFor(key, statesFigure?)`

*Takes `key` (``${DocFile}#${string}``) and optional `statesFigure` (`ComponentType`).*

Returns the states figure when the key is "README.md#studio" and the states figure exists, otherwise returns the entry for the key in FIGURES.

*Source: [DocsPage.tsx:15–18](../../../../../apps/site/src/docs/DocsPage.tsx#L15-L18)*

### `partsOf(page, statesFigure?)`

*Takes `page` (`DocPage`) and optional `statesFigure` (`ComponentType`); returns list of `Part`.*

```mermaid
flowchart TD
    s1(["partsOf"])
    s2["figureFor(${page.file}#${page.slug}, statesFi…"]
    s1 --> s2
    s3["Set parts"]
    s2 --> s3
    s4["Set figured depth"]
    s3 --> s4
    s5["For each block in page.blocks"]
    s4 --> s5
    s6(["Return parts"])
    s5 --> s6
```

- Calls `figureFor(`${page.file}#${page.slug}`, statesFigure)`.
- Sets the parts to `[{ kind: "figure", key: page.slug, Figure: PageFigure }]` when `PageFigure` exists, otherwise an empty list.
- Sets the figured depth to 2 when `PageFigure` exists, otherwise nothing (`null`).
- Walks through each block in the page's blocks:
  - When it is a Mermaid code block:
    - Throws an error if the figured depth is not set.
    - Skips to the next iteration.
  - Appends a `"block"` record with `block` to the parts.
  - When it is a heading:
    - If the figured depth is set and its depth is at most the figured depth, clears the figured depth.
    - Calls `figureFor(`${page.file}#${block.slug}`, statesFigure)`.
    - When `Figure` exists:
      - Appends a `"figure"` record with `key` and `Figure` to the parts.
      - Updates the figured depth to its depth.
- Returns the parts.

*Source: [DocsPage.tsx:20–39](../../../../../apps/site/src/docs/DocsPage.tsx#L20-L39)*

### `DocsNav(current)`

*Accepts props `current` (optional `DocPage`).*

Renders a "Docs" navigation sidebar, iterating over `DOC_NAV_GROUPS`, `group.pages`, and `page.sections`.

*Source: [DocsPage.tsx:41–88](../../../../../apps/site/src/docs/DocsPage.tsx#L41-L88)*

### `PageLink(page, rel)`

*Accepts props `page` (`DocNavPage`) and `rel` ("prev" or "next").*

Renders a link to `page.path`, with conditional content.

*Source: [DocsPage.tsx:90–105](../../../../../apps/site/src/docs/DocsPage.tsx#L90-L105)*

### `Article(page, statesFigure?)`

*Accepts props `page` (`DocPage`) and optional `statesFigure` (`ComponentType`).*

- Finds the position in the doc navigation order (`DOC_NAV_ORDER`) whose path matches the page's path.
- Sets the previous to the previous entry in the doc navigation order when there is a preceding entry, otherwise nothing (`undefined`).
- Sets the next to the next entry in the doc navigation order when a matching entry was found, otherwise nothing (`undefined`).
- Calls `partsOf(page, statesFigure)`.
- Renders an article view, composed of `Inlines`, `MarkdownBlock`, `PageLink`, iterating over `parts`.

*Source: [DocsPage.tsx:107–135](../../../../../apps/site/src/docs/DocsPage.tsx#L107-L135)*

### `NotFound()`

Renders a "Page not found" view, with a link to `/docs`.

*Source: [DocsPage.tsx:137–153](../../../../../apps/site/src/docs/DocsPage.tsx#L137-L153)*

### `DocsPage(pathname, pages, statesFigure?)`

*Accepts props `pathname` (text), `pages` (list of `DocPage`), and optional `statesFigure` (`ComponentType`).*

- Tracks UI state `navOpen` (initially `false`).
- Strips trailing slashes from the pathname.
- Finds the entry in the pages whose URL-encoded path matches the normalized.
- Sets the in docs to whether the pathname is inside `/docs`.
- Renders a layout, composed of `SiteHeader`, `DocsNav`, `Article`, `NotFound`, `StackFooter`.

*Source: [DocsPage.tsx:155–200](../../../../../apps/site/src/docs/DocsPage.tsx#L155-L200)*
