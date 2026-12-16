# App.tsx

*Source: [examples/everything-dev/apps/app/ui/src/App.tsx](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx) · TypeScript · rev `5fab43010a7b`*

## Types & Contracts

- **`DemoRole`** *(type)* — Lowercase<counter.Role> · [App.tsx:5](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L5)
- **`StoreSnapshot`** *(interface)* — readonly `role: DemoRole`, readonly `state: counter.State`, readonly `pending: boolean`, readonly `error: string | null` · [App.tsx:13–18](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L13-L18)

## Behavior

### `publish(next)`

*Takes `next` (`StoreSnapshot`).*

- Updates `snapshot = next`.
- **For each `listener` in `listeners`:**
  - Calls `listener()`.

*Source: [App.tsx:29–34](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L29-L34)*

### `callRpc(role, event?)`

*Takes `role` (`DemoRole`) and optional `event` (`counter.Event`).*

- Sets `{ procedure }` to `endpoints[event.type]` when `event`, otherwise `counter.getEndpoint`.
- Calls `publish({ ...snapshot, pending: true })`.
- **Tries the following:**
  - Awaits `fetch(`/rpc/${procedure}`, { method: "POST", headers: { "content-type": "application/js…` (as `response`).
  - Awaits `response.json()` (as `parsed`).
  - Throws `Error` (`"Invalid RPC response"`) if `parsed` is missing or false or `parsed` is not an object or `!("ok" in parsed)` or `parsed.ok` is not a boolean.
  - Sets `state` to `counter.parseState(parsed.state)` when `"state" in parsed`, otherwise `undefined`.
  - Throws `Error` (`"Invalid counter state"`) if `parsed.ok` and `state` is missing or false.
  - Sets `error` to `parsed.error` when `"error" in parsed`, otherwise `undefined`.
  - Sets `refusal` to `error && typeof error === "object" && "code" in error && typeof error.code === "str…`.
  - Calls `publish({ ...snapshot, state: state ?? snapshot.state, pending: false, error: parsed.ok…`.
  **On failure:**
    - Calls `publish({ ...snapshot, pending: false, error: "Unable to reach the verified plugin API.…`.

*Source: [App.tsx:36–70](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L36-L70)*

### `subscribe(listener)`

*Takes `listener` (`() => void`); returns `() => void`.*

- Calls `listeners.add(listener)`.
- **If** `initialized` is missing or false:
  - Updates `initialized = true`.
  - Reads `void callRpc(snapshot.role)`.
- Removes `listener` from `listeners`.

*Source: [App.tsx:72–81](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L72-L81)*

### `getSnapshot()`

*Returns `StoreSnapshot`.*

Returns `snapshot`.

*Source: [App.tsx:83–85](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L83-L85)*

### `selectRole(role)`

*Takes `role` (`DemoRole`).*

Calls `publish({ ...snapshot, role, error: null })`.

*Source: [App.tsx:87–89](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L87-L89)*

### `App()`

Calls `useSyncExternalStore(subscribe, getSnapshot, getSnapshot)` (as `{ role, state, pending, error }`), then renders a "Everything.dev Verified Counter" `<main>` view, iterating over `ROLES`.

*Source: [App.tsx:98–199](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L98-L199)*
