# Module Specification: `main.tsx`

- **Source:** `template/apps/app/src/main.tsx` (TypeScript, rev `7371b9d21307`)
- **Coverage:** 9 explained · 1 partial · 2 opaque (12 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `Greeter` | ReturnType<typeof runtimeOf> | `main.tsx:L17` |

## Behaviors

### `container` (value)

- **Contract (declared/inferred):** Returns `HTMLElement | null`

**Execution sequence:**
1. Stores as `container`: Calls `document.getElementById("root")`.

<details>
<summary>Details & Provenance (`main.tsx:L13`, status: explained)</summary>

- Raw return type: `HTMLElement | null`
- Source span: `template/apps/app/src/main.tsx:13-13` (offsets `464..514`, hash `e36c6c8a8925`)

</details>

### `(IfStatement)` (opaque)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `if (!container) throw new Error("index.html has no #root");` (`main.tsx:L14`).

<details>
<summary>Details & Provenance (`main.tsx:L14`, status: opaque)</summary>

- Source span: `template/apps/app/src/main.tsx:14-14` (offsets `515..574`, hash `abd7770390bc`)

</details>

### `root` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `root`: Calls `createRoot(container)`.

<details>
<summary>Details & Provenance (`main.tsx:L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/main.tsx:15-15` (offsets `575..610`, hash `c22509500336`)

</details>

### `runtimeOf` (function)

- **Inputs:** `layer: typeof greeter`
- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `ManagedRuntime.make(Layer.provide(layer, KeyValueStore.layerStorage(() => localStorage)…`.

<details>
<summary>Details & Provenance (`main.tsx:L16`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `template/apps/app/src/main.tsx:16-16` (offsets `611..746`, hash `48bffa4d7bdf`)

</details>

### `latest` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `latest`: Calls `runtimeOf(greeter)`.

<details>
<summary>Details & Provenance (`main.tsx:L19`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `template/apps/app/src/main.tsx:19-19` (offsets `793..825`, hash `401a9b38d756`)

</details>

### `carried` (value)

- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `carried`: Calls `nameIn(location.search)`.

<details>
<summary>Details & Provenance (`main.tsx:L21`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/apps/app/src/main.tsx:21-21` (offsets `860..900`, hash `08c846d922d5`)

</details>

### `show` (function)

- **Inputs:** `runtime: Greeter`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `greeted` to `opened`.
2. Awaits `ready(runtime)`.
3. **If** `runtime !== latest`:
   1. Returns result of: Calls `runtime.dispose()`.
4. Calls `flushSync(() => root.render(<StrictMode><App runtime={runtime} greeted={greeted} /></St…`.
5. Sets `previous` to `showing`.
6. Mutates state: showing = runtime.
7. Returns result of: Calls `previous?.dispose()`.

<details>
<summary>Details & Provenance (`main.tsx:L24-L33`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `template/apps/app/src/main.tsx:24-33` (offsets `1021..1489`, hash `ed800788100e`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. **[Opaque expression]** `void show(latest)` (`main.tsx:L35`).

<details>
<summary>Details & Provenance (`main.tsx:L35`, status: opaque)</summary>

- Source span: `template/apps/app/src/main.tsx:35-35` (offsets `1491..1509`, hash `194f705c23a1`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `import.meta.hot?.accept("./greeter.vibe", (saved) => { if (saved === undefined) return;…`.

<details>
<summary>Details & Provenance (`main.tsx:L37-L42`, status: explained)</summary>

- Source span: `template/apps/app/src/main.tsx:37-42` (offsets `1511..1795`, hash `a9bda0040368`)

</details>
