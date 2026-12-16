# Module Specification: `SiteHeader.tsx`

- **Source:** `apps/site/src/SiteHeader.tsx` (TypeScript, rev `417303325513`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `VibestackLogo` (function)

- **Inputs:** `{ className }: { readonly className?: string }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 32 32" aria-hidden className={cn("size-7 flex-none", className)} > <pat…`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L4-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/SiteHeader.tsx:4-22` (offsets `110..624`, hash `3da1ca18bfd0`)

</details>

### `GitHubMark` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current"> <path d="M8 0.2A7.8…`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L24-L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/SiteHeader.tsx:24-30` (offsets `626..1234`, hash `ed3b4abfe5da`)

</details>

### `StarMark` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-none stroke-current" stroke…`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L32-L45`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/SiteHeader.tsx:32-45` (offsets `1236..1583`, hash `24edfb83518d`)

</details>

### `ThemeMarks` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<> <svg viewBox="0 0 16 16" aria-hidden className="hidden size-4 fill-none stroke-current…`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L47-L72`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/SiteHeader.tsx:47-72` (offsets `1585..2350`, hash `966653fbbfeb`)

</details>

### `toggleTheme` (function)

- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `root` to `document.documentElement`.
2. Sets `dark` to `root.classList.contains("dark") || (!root.classList.contains("light") && window.mat…`.
3. Sets `next` to `dark ? "light" : "dark"`.
4. Calls `root.classList.toggle("dark", next === "dark")`.
5. Calls `root.classList.toggle("light", next === "light")`.
6. **Runs protected scope** with failure handling:
   1. Calls `window.localStorage.setItem(THEME_KEY, next)`.
   **On failure** (`any exception`):
      1. Returns `void`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L76-L89`, status: explained)</summary>

- Raw return type: `void`
- Source span: `apps/site/src/SiteHeader.tsx:76-89` (offsets `2390..2854`, hash `e18e0b52a502`)

</details>

### `SiteHeader` (exported function)

- **Inputs:** `{ inDocs = false }: { readonly inDocs?: boolean }`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 …`.

<details>
<summary>Details & Provenance (`SiteHeader.tsx:L91-L124`, status: explained)</summary>

- Raw return type: `any`
- Source span: `apps/site/src/SiteHeader.tsx:91-124` (offsets `2856..4120`, hash `841693584528`)

</details>
