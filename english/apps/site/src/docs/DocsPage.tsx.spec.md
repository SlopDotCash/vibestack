# DocsPage.tsx

*Source: [apps/site/src/docs/DocsPage.tsx](../../../../../apps/site/src/docs/DocsPage.tsx) · TypeScript · rev `86337acfb7ce`*

This file renders a documentation page on the site: the docs sidebar, the article body with figures placed after the headings they belong to, links to the previous and next pages, and a fallback for unknown paths.

## Types & Contracts

- **`Part`** *(type)*: one renderable piece of an article. It is either a parsed Markdown block (`{ kind: "block", block }`) or a figure component tied to a heading slug (`{ kind: "figure", key, Figure }`). · [DocsPage.tsx:11–13](../../../../../apps/site/src/docs/DocsPage.tsx#L11-L13)

## Behavior

### `figureFor(key, statesFigure?)`

*Takes `key` (`` `${DocFile}#${string}` ``) and an optional `statesFigure` (`ComponentType`).*

This function looks up the figure for a `file#slug` key. `README.md#studio` is the only special case: if the caller passed a `statesFigure`, that component is used. Every other key, and `README.md#studio` when no `statesFigure` is given, resolves through the static `FIGURES` table. The result is `undefined` when the table has no entry for the key.

*Source: [DocsPage.tsx:15–18](../../../../../apps/site/src/docs/DocsPage.tsx#L15-L18)*

### `partsOf(page, statesFigure?)`

*Takes `page` (`DocPage`) and an optional `statesFigure` (`ComponentType`); returns `Part[]`.*

This function turns a page's blocks into the ordered list of parts the article renders. Each figure goes directly after the heading it belongs to.

1. **Page-level figure.** If there is a figure for `page.file#page.slug`, the list starts with that figure. The page then counts as "figured" at depth 2.
2. **Walk the blocks in order:**
   - **Mermaid code blocks are never rendered.** They are dropped on the assumption that a figure already illustrates them. If a Mermaid block appears when no figured section is open, the function throws: `"<page.path> has a Mermaid diagram under no heading of FIGURES, which the site would show as its source"`. This fails the build instead of showing raw diagram source on the site.
   - Every other block is added as a `block` part.
   - **Headings** do two more things:
     - A heading at or above the open figured depth (that is, `depth ≤ figuredDepth`) closes that figured section.
     - If there is a figure for `page.file#heading.slug`, it is added right after the heading. That heading's depth becomes the new figured depth.

A Mermaid block is therefore allowed only inside a section, or a deeper subsection, whose heading (or page) has a registered figure.

*Source: [DocsPage.tsx:20–39](../../../../../apps/site/src/docs/DocsPage.tsx#L20-L39)*

### `DocsNav(current)`

*Accepts props `current` (`DocPage | undefined`).*

This component renders the sidebar as a `<nav aria-label="Docs">`. There is one labelled group for each entry in `DOC_NAV_GROUPS`, and each group lists its pages as links.

- A page is active when its path equals `current?.path`. The active link gets `aria-current="page"` and highlighted styling.
- When the active page has sections, a nested list of in-page anchor links (`#<section.slug>`) appears under it.

*Source: [DocsPage.tsx:41–88](../../../../../apps/site/src/docs/DocsPage.tsx#L41-L88)*

### `PageLink(page, rel)`

*Accepts props `page` (`DocNavPage`) and `rel` (`"prev" | "next"`).*

This component renders a card link to `page.path` that carries the matching `rel` attribute. The card has a small caption ("← Previous" or "Next →") above the page label. Next links are right-aligned.

*Source: [DocsPage.tsx:90–105](../../../../../apps/site/src/docs/DocsPage.tsx#L90-L105)*

### `Article(page, statesFigure?)`

*Accepts props `page` (`DocPage`) and an optional `statesFigure` (`ComponentType`).*

This component renders one documentation page.

- It finds the page's position in `DOC_NAV_ORDER` by matching path.
  - **Previous** is the entry before it. There is none when the page is first or not found.
  - **Next** is the entry after it. There is none when the page is not found or is last.
- It builds the parts with `partsOf`, which throws on a stray Mermaid diagram.
- It renders an `<article>` with the page title as an `<h1>` (rendered with `Inlines`), followed by each part in order:
  - figures appear in a spaced wrapper, keyed by slug
  - blocks render through `MarkdownBlock`, keyed by index. This is safe because a page's blocks are parsed once and never reorder.
- Below the article, a `<nav aria-label="Pages">` shows the previous and next `PageLink`s that exist.

*Source: [DocsPage.tsx:107–135](../../../../../apps/site/src/docs/DocsPage.tsx#L107-L135)*

### `NotFound()`

This component renders a "Page not found" heading with links to read the docs (`/docs`) or go home (`/`).

*Source: [DocsPage.tsx:137–153](../../../../../apps/site/src/docs/DocsPage.tsx#L137-L153)*

### `DocsPage(pathname, pages, statesFigure?)`

*Accepts props `pathname` (`string`), `pages` (`readonly DocPage[]`), and an optional `statesFigure` (`ComponentType`).*

`DocsPage` is the exported page shell. It resolves the current page from the URL and lays out the header, sidebar, content and footer.

- **Page resolution.** It removes trailing slashes from `pathname`, then picks the first page whose `encodeURI(path)` equals the result exactly.
- **Docs context.** The path is inside the docs when it is exactly `/docs` or starts with `/docs/`. This check uses the raw `pathname`, not the normalized one. The result is passed to `SiteHeader`.
- **Sidebar.** It appears only inside the docs:
  - On small screens a toggle button shows the current page's label, or "Docs" when no page matched. Its `+`/`−` indicator flips the local `navOpen` state, which starts `false`. The button exposes `aria-expanded` and controls `#docs-sidebar-nav`.
  - On large screens the nav is always visible and sticky, and the toggle is hidden.
  - The sidebar contains `DocsNav`, with the resolved page marked as current.
- **Main content.** It renders `Article` for the matched page, or `NotFound` when nothing matched. Outside the docs, the main column spans the full grid width.
- `StackFooter` closes the layout.

*Source: [DocsPage.tsx:155–200](../../../../../apps/site/src/docs/DocsPage.tsx#L155-L200)*
