# Module Specification: `main.tsx`

- **Source:** `examples/fullstack/src/web/main.tsx` (TypeScript, rev `6e07337bd547`)
- **Coverage:** 10 explained · 0 partial · 1 opaque (11 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `HotState` | `root?: Root` | `main.tsx:L12-L14` |
| class | `ErrorBoundary` | extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> | `main.tsx:L16-L31` |

## Behaviors

### `ErrorBoundary.getDerivedStateFromError` (method)

- **Contract (declared/inferred):** Returns `{ failed: boolean; }`

**Execution sequence:**
1. Returns `{ failed: true }`.

<details>
<summary>Details & Provenance (`main.tsx:L18-L20`, status: explained)</summary>

- Raw return type: `{ failed: boolean; }`
- Source span: `examples/fullstack/src/web/main.tsx:18-20` (offsets `751..819`, hash `cb9d25242db7`)

</details>

### `ErrorBoundary.render` (method)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **If** `this.state.failed`:
   1. Returns `<main role="alert" className="mx-auto max-w-lg px-4 py-8 text-destructive"> Something wen…`.
2. Returns `this.props.children`.

<details>
<summary>Details & Provenance (`main.tsx:L21-L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/main.tsx:21-30` (offsets `822..1123`, hash `c53c8de90fa2`)

</details>

### `name` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `name`: Calls `crypto.getRandomValues(new Uint32Array(4)).join("-")`.

<details>
<summary>Details & Provenance (`main.tsx:L33`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/fullstack/src/web/main.tsx:33-33` (offsets `1127..1193`, hash `42e059f67430`)

</details>

### `runtime` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `runtime`: Calls `ManagedRuntime.make(browser(location.origin, name))`.

<details>
<summary>Details & Provenance (`main.tsx:L34`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/fullstack/src/web/main.tsx:34-34` (offsets `1194..1262`, hash `a5a0090610ae`)

</details>

### `run` (function)

- **Inputs:** `use: (tab: Tab.Shape) => Effect.Effect<unknown, unkn…`
- **Contract (declared/inferred):** Returns `Fiber<unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `runtime.runFork(Effect.flatMap(Effect.service(Tab), use))`.

<details>
<summary>Details & Provenance (`main.tsx:L35`, status: explained)</summary>

- Raw return type: `Fiber<unknown, unknown>`
- Source span: `examples/fullstack/src/web/main.tsx:35-35` (offsets `1263..1395`, hash `ea1ef6aec09f`)

</details>

### `listening` (value)

- **Contract (declared/inferred):** Returns `Fiber<unknown, unknown>`

**Execution sequence:**
1. Stores as `listening`: Calls `run((tab) => tab.listen())`.

<details>
<summary>Details & Provenance (`main.tsx:L36`, status: explained)</summary>

- Raw return type: `Fiber<unknown, unknown>`
- Source span: `examples/fullstack/src/web/main.tsx:36-36` (offsets `1396..1441`, hash `8a9d21f68404`)

</details>

### `App` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `{ state: client = initial, cause, send }`: Calls `useMachine(runtime)`.
2. Stores as `onEdit`: Calls `useCallback((op: Op) => { run((tab) => tab.enqueue(op)); }, [])`.
3. Stores as `onOnline`: Calls `useCallback((online: boolean) => { if (online) run((tab) => tab.goOnline()); else send(…`.
4. Returns `<> {cause !== undefined && ( <div role="alert" className="mx-auto max-w-lg px-4 pt-4 text…`.

<details>
<summary>Details & Provenance (`main.tsx:L38-L55`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/main.tsx:38-55` (offsets `1443..2120`, hash `8aabdd6620f8`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `root.render( <StrictMode> <ErrorBoundary> <App /> </ErrorBoundary> </StrictMode>, )`.

<details>
<summary>Details & Provenance (`main.tsx:L60-L66`, status: explained)</summary>

- Source span: `examples/fullstack/src/web/main.tsx:60-66` (offsets `2264..2366`, hash `f04359860f3b`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (import.meta.hot) { import.meta.hot.accept(); import.meta.hot.dispose((data: HotState) => { data…` (`main.tsx:L68-L75`).

<details>
<summary>Details & Provenance (`main.tsx:L68-L75`, status: opaque)</summary>

- Source span: `examples/fullstack/src/web/main.tsx:68-75` (offsets `2368..2557`, hash `981a776dc153`)

</details>
