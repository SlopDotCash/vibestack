# Site.tsx

*Source: [apps/site/src/Site.tsx](../../../../apps/site/src/Site.tsx) · TypeScript · rev `e996f42b5ccc`*

## Data Shapes & Contracts

### `LoadedSiteRoute` *(Data Shape)* · [Site.tsx:6–9](../../../../apps/site/src/Site.tsx#L6-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **kind** | `RouteKind` | required, read-only |
| **element** | `ReactElement` | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`RouteKind`** | type | "home" or "docs" | [Site.tsx:4](../../../../apps/site/src/Site.tsx#L4) |

## Behavior

### `loadDocPages(pathname)`

*Takes `pathname` (text); asynchronously returns list of `DocPage`.*

Returns `(await import("virtual:docs-file/SPEC.md")).DOC_FILE_PAGES` if the pathname is inside `/docs/spec`, then returns `(await import("virtual:docs-file/README.md")).DOC_FILE_PAGES` when the pathname is inside `/docs`, otherwise returns an empty list.

*Source: [Site.tsx:11–19](../../../../apps/site/src/Site.tsx#L11-L19)*

### `loadSiteRoute(pathname)`

*Takes `pathname` (text); asynchronously returns `LoadedSiteRoute`.*

- When the pathname is "/" or the pathname is "/index.html":
  - Awaits `import("./App.tsx")`.
  - Returns a `"home"` record with `element`.
- When the pathname is "/docs/studio" or the pathname is "/docs/studio/":
  - Runs `import("./docs/DocsPage.tsx")` and `loadDocPages(pathname)` and `import("./docs/StatesFigure.tsx")` concurrently.
  - Returns a `"docs"` record with `element`, `pathname` and `pages`.
- Runs `import("./docs/DocsPage.tsx")` and `loadDocPages(pathname)` concurrently.
- Returns a `"docs"` record with `element`, `pathname` and `pages`.

*Source: [Site.tsx:21–39](../../../../apps/site/src/Site.tsx#L21-L39)*
