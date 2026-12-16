# Module Specification: `App.tsx`

- **Source:** `examples/everything-dev/apps/app/ui/src/App.tsx` (TypeScript, rev `5fab43010a7b`)
- **Coverage:** 13 explained · 0 partial · 0 opaque (13 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `DemoRole` | Lowercase<counter.Role> | `App.tsx:L5` |
| interface | `StoreSnapshot` | readonly `role: DemoRole`, readonly `state: counter.State`, readonly `pending: boolean`, readonly `error: string \| null` | `App.tsx:L13-L18` |

## Behaviors

### `publish` (function)

- **Inputs:** `next: StoreSnapshot`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Mutates state: snapshot = next.
2. **Loops (for-of)** over `const listener of listeners`:
   1. Calls `listener()`.

<details>
<summary>Details & Provenance (`App.tsx:L29-L34`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:29-34` (offsets `739..863`, hash `cb47b13c14dc`)

</details>

### `callRpc` (function)

- **Inputs:** `role: DemoRole`, `event?: counter.Event`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Sets `{ procedure }` to `event ? endpoints[event.type] : counter.getEndpoint`.
2. Calls `publish({ ...snapshot, pending: true })`.
3. **Runs protected scope** with failure handling:
   1. Stores as `response`: Awaits `fetch(`/rpc/${procedure}`, { method: "POST", headers: { "content-type": "application/js…`.
   2. Stores as `parsed`: Awaits `response.json()`.
   3. **If** `!parsed || typeof parsed !== "object" || !("ok" in parsed) || typeof parsed.ok …`:
      1. **Throws** `new Error("Invalid RPC response")`.
   4. Sets `state` to `"state" in parsed ? counter.parseState(parsed.state) : undefined`.
   5. **If** `parsed.ok && !state`:
      1. **Throws** `new Error("Invalid counter state")`.
   6. Sets `error` to `"error" in parsed ? parsed.error : undefined`.
   7. Sets `refusal` to `error && typeof error === "object" && "code" in error && typeof error.code === "str…`.
   8. Calls `publish({ ...snapshot, state: state ?? snapshot.state, pending: false, error: parsed.ok…`.
   **On failure** (`any exception`):
      1. Calls `publish({ ...snapshot, pending: false, error: "Unable to reach the verified plugin API.…`.

<details>
<summary>Details & Provenance (`App.tsx:L36-L70`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:36-70` (offsets `865..2277`, hash `3d1f65a0d4fd`)

</details>

### `subscribe` (function)

- **Inputs:** `listener: () => void`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Calls `listeners.add(listener)`.
2. **If** `!initialized`:
   1. Mutates state: initialized = true.
   2. **[Opaque expression]** `void callRpc(snapshot.role)` (`App.tsx:L76`).
3. Mutates state: Removes `listener` from `listeners`.

<details>
<summary>Details & Provenance (`App.tsx:L72-L81`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:72-81` (offsets `2279..2499`, hash `475aee1e6f21`)

</details>

### `getSnapshot` (function)

- **Contract (declared/inferred):** Returns `StoreSnapshot`

**Execution sequence:**
1. Returns `snapshot`.

<details>
<summary>Details & Provenance (`App.tsx:L83-L85`, status: explained)</summary>

- Raw return type: `StoreSnapshot`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:83-85` (offsets `2501..2561`, hash `893fee15ea34`)

</details>

### `selectRole` (function)

- **Inputs:** `role: DemoRole`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `publish({ ...snapshot, role, error: null })`.

<details>
<summary>Details & Provenance (`App.tsx:L87-L89`, status: explained)</summary>

- Raw return type: `void`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:87-89` (offsets `2563..2655`, hash `6ca72a82f82c`)

</details>

### `App` (exported function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `{ role, state, pending, error }`: Calls `useSyncExternalStore(subscribe, getSnapshot, getSnapshot)`.
2. Returns `<main data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-qu…`.

<details>
<summary>Details & Provenance (`App.tsx:L98-L199`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/apps/app/ui/src/App.tsx:98-199` (offsets `2896..6673`, hash `5b7e9155c95a`)

</details>
