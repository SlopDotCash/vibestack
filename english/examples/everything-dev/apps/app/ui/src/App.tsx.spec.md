# App.tsx

*Source: [examples/everything-dev/apps/app/ui/src/App.tsx](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx) · TypeScript · rev `5fab43010a7b`*

## Overview

```mermaid
flowchart LR
    publish["publish"]
    snapshot["snapshot"]
    callRpc["callRpc"]
    subscribe["subscribe"]
    selectRole["selectRole"]
    App["App"]
    getSnapshot["getSnapshot"]
    ROLES["ROLES"]
    publish --> snapshot
    callRpc --> snapshot
    callRpc --> publish
    subscribe --> snapshot
    subscribe --> callRpc
    selectRole --> snapshot
    selectRole --> publish
    App --> subscribe
    App --> getSnapshot
    App --> ROLES
```

## Data Shapes & Contracts

### `StoreSnapshot` *(Data Shape)* · [App.tsx:13–18](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L13-L18)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **role** | `DemoRole` | required, read-only |
| **state** | `counter.State` | required, read-only |
| **pending** | yes/no flag | required, read-only |
| **error** | text or none | required, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`DemoRole`** | type | `Lowercase<counter.Role>` | [App.tsx:5](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L5) |

## Behavior

### `endpoints`

| Key | Value |
| :--- | :--- |
| `increment` | counter.incrementEndpoint |
| `decrement` | counter.decrementEndpoint |
| `reset` | counter.resetEndpoint |

*Source: [App.tsx:7–11](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L7-L11)*

### `snapshot`

| Key | Value |
| :--- | :--- |
| `role` | "member" |
| `state` | counter.initial |
| `pending` | false |
| `error` | null |

*Source: [App.tsx:22–27](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L22-L27)*

### `publish(next)`

*Takes `next` (`StoreSnapshot`).*

- Updates the snapshot to the next.
- Walks through each listener in the listeners:
  - Calls `listener()`.

*Source: [App.tsx:29–34](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L29-L34)*

### `callRpc(role, event?)`

*Takes `role` (`DemoRole`) and optional `event` (`counter.Event`).*

```mermaid
flowchart TD
    s1(["callRpc"])
    s2["Set { procedure }"]
    s1 --> s2
    s3["publish({ ...snapshot, pending: true })"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
```

- Sets `{ procedure }` to `endpoints[event.type]` when the event exists, otherwise the counter's get endpoint.
- Calls `publish({ ...snapshot, pending: true })`.
- Tries the following:
  - Awaits `fetch(`/rpc/${procedure}`, { method: "POST", headers: { "content-type": "application/js…`.
  - Awaits `response.json()`.
  - Throws an error ("Invalid RPC response") if the parsed is missing or the parsed is not an object or `!("ok" in parsed)` or the parsed's ok is not a boolean.
  - Sets the state to `counter.parseState(parsed.state)` when `"state" in parsed`, otherwise nothing (`undefined`).
  - Throws an error ("Invalid counter state") if `parsed.ok` and the state is missing.
  - Sets the error to the parsed's error when `"error" in parsed`, otherwise nothing (`undefined`).
  - Sets the refusal to whether the error exists and the error is an object and `"code" in error` and `typeof error.code` is `"str…`.
  - Calls `publish({ ...snapshot, state: state ?? snapshot.state, pending: false, error: parsed.ok…`.
  On failure:
    - Calls `publish({ ...snapshot, pending: false, error: "Unable to reach the verified plugin API.…`.

*Source: [App.tsx:36–70](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L36-L70)*

### `subscribe(listener)`

*Takes `listener` (function returning nothing); returns function returning nothing.*

- Adds the listener to the listeners.
- When the initialized is missing:
  - Updates the initialized to true.
  - Reads `void callRpc(snapshot.role)`.
- Removes the listener from the listeners.

*Source: [App.tsx:72–81](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L72-L81)*

### `getSnapshot()`

*Returns `StoreSnapshot`.*

Returns the snapshot.

*Source: [App.tsx:83–85](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L83-L85)*

### `selectRole(role)`

*Takes `role` (`DemoRole`).*

Calls `publish({ ...snapshot, role, error: null })`.

*Source: [App.tsx:87–89](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L87-L89)*

### `ROLES`

| ID | label |
| :--- | :--- |
| "anonymous" | "Anonymous" |
| "member" | "Member" |
| "admin" | "Admin" |

*Source: [App.tsx:91–95](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L91-L95)*

### `App()`

Calls `useSyncExternalStore(subscribe, getSnapshot, getSnapshot)`, then renders a "Verified Counter" view, iterating over `ROLES`.

*Source: [App.tsx:98–199](../../../../../../../examples/everything-dev/apps/app/ui/src/App.tsx#L98-L199)*
