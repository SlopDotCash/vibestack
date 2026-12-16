# Module Specification: `App.tsx`

- **Source:** `packages/studio/src/page/App.tsx` (TypeScript, rev `a8d9aea3e64c`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| class | `ChunkErrorBoundary` | extends Component<{ children: ReactNode }, { failed: boolean }> | `App.tsx:L18-L33` |

## Behaviors

### `Components` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `Components`: Calls `lazy(() => import("./Components.tsx").then((m) => ({ default: m.Components })))`.

<details>
<summary>Details & Provenance (`App.tsx:L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:12-12` (offsets `666..765`, hash `00ba9e40b764`)

</details>

### `StateGraph` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `StateGraph`: Calls `lazy(() => import("./StateGraph.tsx").then((m) => ({ default: m.StateGraph })))`.

<details>
<summary>Details & Provenance (`App.tsx:L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:13-13` (offsets `766..865`, hash `d927610d78c7`)

</details>

### `SplitView` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `SplitView`: Calls `lazy(() => import("./SplitView.tsx").then((m) => ({ default: m.SplitView })))`.

<details>
<summary>Details & Provenance (`App.tsx:L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:14-14` (offsets `866..962`, hash `4709c2decf5e`)

</details>

### `Prototypes` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `Prototypes`: Calls `lazy(() => import("./Prototypes.tsx").then((m) => ({ default: m.Prototypes })))`.

<details>
<summary>Details & Provenance (`App.tsx:L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:15-15` (offsets `963..1062`, hash `615acfebc95c`)

</details>

### `BuildOverlays` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `BuildOverlays`: Calls `lazy(() => import("./Build.tsx").then((m) => ({ default: m.BuildOverlays })))`.

<details>
<summary>Details & Provenance (`App.tsx:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:16-16` (offsets `1063..1163`, hash `6ccf568733a6`)

</details>

### `ChunkErrorBoundary.getDerivedStateFromError` (method)

- **Contract (declared/inferred):** Returns `{ failed: boolean; }`

**Execution sequence:**
1. Returns `{ failed: true }`.

<details>
<summary>Details & Provenance (`App.tsx:L20`, status: explained)</summary>

- Raw return type: `{ failed: boolean; }`
- Source span: `packages/studio/src/page/App.tsx:20-20` (offsets `1296..1358`, hash `0bdcc3cd5039`)

</details>

### `ChunkErrorBoundary.render` (method)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `!this.state.failed`:
   1. Returns `this.props.children`.
2. Returns `<div className="mx-auto flex w-full max-w-160 flex-col gap-3 p-6"> <Alert variant="destru…`.

<details>
<summary>Details & Provenance (`App.tsx:L21-L32`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:21-32` (offsets `1361..1949`, hash `6f1a5312e795`)

</details>

### `ViewFallback` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className="mx-auto flex w-full max-w-220 flex-col gap-4 px-8 pt-6"> <Skeleton classN…`.

<details>
<summary>Details & Provenance (`App.tsx:L35-L40`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:35-40` (offsets `1953..2141`, hash `8fda71758b25`)

</details>

### `ToastBar` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `activeToast`: Calls `useStudioSelector(() => S.toast)`.
2. Returns `<div role="status" aria-live="polite" className={cn("fixed bottom-6 left-1/2 z-40 flex ma…`.

<details>
<summary>Details & Provenance (`App.tsx:L42-L52`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:42-52` (offsets `2143..2777`, hash `da2e4175685e`)

</details>

### `App` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Calls `useStudio()`.
2. Stores as `[publishing, setPublishing]`: Calls `useState(false)`.
3. Stores as `[discarding, setDiscarding]`: Calls `useState(false)`.
4. Sets `openPublish` to `() => { if (!S.publishing && can({ type: "publish", changes: 0 })) setPublishing(tr…`.
5. Sets `hasOverlay` to `S.drawer || S.cmdOpen || publishing || discarding || S.reviewOpen || S.overwrite.le…`.
6. Calls `useEffect(() => { const disconnect = connect(); const keys = (e: KeyboardEvent) => { co…`.
7. Stores as `spec`: Calls `current()`.
8. Sets `graph` to `spec ? graphOf(spec.file) : undefined`.
9. Returns `<> <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground m…`.

<details>
<summary>Details & Provenance (`App.tsx:L54-L143`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/src/page/App.tsx:54-143` (offsets `2779..8049`, hash `e1ba23a35797`)

</details>
