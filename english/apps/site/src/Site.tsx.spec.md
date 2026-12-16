# Site.tsx

*Source: [apps/site/src/Site.tsx](../../../../apps/site/src/Site.tsx) · TypeScript · rev `e996f42b5ccc`*

## Types & Contracts

- **`RouteKind`** *(type)* — "home" | "docs" · [Site.tsx:4](../../../../apps/site/src/Site.tsx#L4)
- **`LoadedSiteRoute`** *(interface)* — readonly `kind: RouteKind`, readonly `element: ReactElement` · [Site.tsx:6–9](../../../../apps/site/src/Site.tsx#L6-L9)

## Behavior

### `loadDocPages(pathname)`

*Takes `pathname` (`string`); asynchronously returns `Promise<readonly DocPage[]>`.*

Returns `(await import("virtual:docs-file/SPEC.md")).DOC_FILE_PAGES` if `pathname` is "/docs/spec" or `pathname` starts with `"/docs/spec/"`, returns `(await import("virtual:docs-file/README.md")).DOC_FILE_PAGES` if `pathname` is "/docs" or `pathname` starts with `"/docs/"`, and returns `[]`.

*Source: [Site.tsx:11–19](../../../../apps/site/src/Site.tsx#L11-L19)*

### `loadSiteRoute(pathname)`

*Takes `pathname` (`string`); asynchronously returns `Promise<LoadedSiteRoute>`.*

- **If** `pathname` is "/" or `pathname` is "/index.html":
  - Awaits `import("./App.tsx")` (as `{ App }`).
  - Returns `{ kind: "home", element: <App /> }`.
- **If** `pathname` is "/docs/studio" or `pathname` is "/docs/studio/":
  - Runs `import("./docs/DocsPage.tsx")` and `loadDocPages(pathname)` and `import("./docs/StatesFigure.tsx")` concurrently (as `[{ DocsPage }, pages, { StatesFigure }]`).
  - Returns `{ kind: "docs", element: <DocsPage pathname={pathname} pages={pages} statesFigure={States…`.
- Runs `import("./docs/DocsPage.tsx")` and `loadDocPages(pathname)` concurrently (as `[{ DocsPage }, pages]`).
- Returns `{ kind: "docs", element: <DocsPage pathname={pathname} pages={pages} /> }`.

*Source: [Site.tsx:21–39](../../../../apps/site/src/Site.tsx#L21-L39)*
