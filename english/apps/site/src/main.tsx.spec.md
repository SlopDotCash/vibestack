# Module Specification: `main.tsx`

- **Source:** `apps/site/src/main.tsx` (TypeScript, rev `124f379ba6e2`)
- **Coverage:** 7 explained · 0 partial · 1 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `HotState` | `root?: Root` | `main.tsx:L6-L8` |

## Behaviors

### `container` (value)

- **Contract (declared/inferred):** Returns `HTMLElement | null`

**Execution sequence:**
1. Stores as `container`: Calls `document.getElementById("root")`.

<details>
<summary>Details & Provenance (`main.tsx:L11`, status: explained)</summary>

- Raw return type: `HTMLElement | null`
- Source span: `apps/site/src/main.tsx:11-11` (offsets `276..326`, hash `e36c6c8a8925`)

</details>

### `mount` (function)

- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. **If** `!container`:
   1. Returns `void`.
2. Stores as `route`: Awaits `loadSiteRoute(pathname)`.
3. Sets `page` to `<StrictMode>{route.element}</StrictMode>`.
4. **If** `root`:
   1. Calls `root.render(page)`.
   **Otherwise:**
      1. **If** `container.firstElementChild && container.dataset.route === route.kind`:
         1. Mutates state: root = hydrateRoot(container, page).
         **Otherwise:**
            1. Mutates state: root = createRoot(container).
            2. Calls `root.render(page)`.

<details>
<summary>Details & Provenance (`main.tsx:L15-L27`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `apps/site/src/main.tsx:15-27` (offsets `398..790`, hash `94dcd10b0917`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.hot) { import.meta.hot.accept(); import.meta.hot.dispose((data: HotState) => { data…` (`main.tsx:L29-L34`).

<details>
<summary>Details & Provenance (`main.tsx:L29-L34`, status: opaque)</summary>

- Source span: `apps/site/src/main.tsx:29-34` (offsets `792..920`, hash `8017321beb79`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `mount().catch(() => { if (container && !container.firstElementChild) { container.textCo…`.

<details>
<summary>Details & Provenance (`main.tsx:L36-L40`, status: explained)</summary>

- Source span: `apps/site/src/main.tsx:36-40` (offsets `922..1069`, hash `8581fefb9444`)

</details>
