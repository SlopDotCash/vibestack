# Module Specification: `Site.tsx`

- **Source:** `apps/site/src/Site.tsx` (TypeScript, rev `e996f42b5ccc`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `RouteKind` | "home" \| "docs" | `Site.tsx:L4` |
| export interface | `LoadedSiteRoute` | readonly `kind: RouteKind`, readonly `element: ReactElement` | `Site.tsx:L6-L9` |

## Behaviors

### `loadDocPages` (function)

- **Inputs:** `pathname: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<readonly DocPage[]>`

**Execution sequence:**
1. **If** `pathname === "/docs/spec" || pathname.startsWith("/docs/spec/")`:
   1. Returns `(await import("virtual:docs-file/SPEC.md")).DOC_FILE_PAGES`.
2. **If** `pathname === "/docs" || pathname.startsWith("/docs/")`:
   1. Returns `(await import("virtual:docs-file/README.md")).DOC_FILE_PAGES`.
3. Returns `[]`.

<details>
<summary>Details & Provenance (`Site.tsx:L11-L19`, status: explained)</summary>

- Raw return type: `Promise<readonly DocPage[]>`
- Source span: `apps/site/src/Site.tsx:11-19` (offsets `236..615`, hash `ed1e96717d7e`)

</details>

### `loadSiteRoute` (exported function)

- **Inputs:** `pathname: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<LoadedSiteRoute>`

**Execution sequence:**
1. **If** `pathname === "/" || pathname === "/index.html"`:
   1. Stores as `{ App }`: Awaits `import("./App.tsx")`.
   2. Returns `{ kind: "home", element: <App /> }`.
2. **If** `pathname === "/docs/studio" || pathname === "/docs/studio/"`:
   1. Stores as `[{ DocsPage }, pages, { StatesFigure }]`: **Runs concurrently**: `import("./docs/DocsPage.tsx")`, `loadDocPages(pathname)`, `import("./docs/StatesFigure.tsx")`
   2. Returns `{ kind: "docs", element: <DocsPage pathname={pathname} pages={pages} statesFigure={States…`.
3. Stores as `[{ DocsPage }, pages]`: **Runs concurrently**: `import("./docs/DocsPage.tsx")`, `loadDocPages(pathname)`
4. Returns `{ kind: "docs", element: <DocsPage pathname={pathname} pages={pages} /> }`.

<details>
<summary>Details & Provenance (`Site.tsx:L21-L39`, status: explained)</summary>

- Raw return type: `Promise<LoadedSiteRoute>`
- Source span: `apps/site/src/Site.tsx:21-39` (offsets `617..1434`, hash `d4fd33d46c1f`)

</details>
