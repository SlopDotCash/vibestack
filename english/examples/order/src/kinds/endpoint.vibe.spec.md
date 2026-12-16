# endpoint.vibe

*Source: [examples/order/src/kinds/endpoint.vibe](../../../../../examples/order/src/kinds/endpoint.vibe) · VibeLang · rev `9778cf138a80`*

## Data Shapes & Contracts

### `Endpoint` *(Data Shape)* · [endpoint.vibe:5–11](../../../../../examples/order/src/kinds/endpoint.vibe#L5-L11)

An instance of the Endpoint kind, as gen writes one into gen/<name>.ts.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **method** | `"Get" \| "Post" \| "Put" \| "Patch" \| "Delete"` | required, read-only |
| **path** | text | required, read-only |
| **does** | text | required, read-only |
| **as** | text | required, read-only |
| **machine** | `{ readonly spec: string }` | required, read-only |

### `Route` *(Data Shape)* · [endpoint.vibe:20–24](../../../../../examples/order/src/kinds/endpoint.vibe#L20-L24)

A route of the program: an endpoint of the spec, and what a request to it does.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **endpoint** | `I` | required, read-only |
| **answer** | function returning `Effect.Effect<Proof,…` | required, read-only |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`NotThisSender`** | The caller is signed in as someone other than the one this route is sent as. (payload `{ path: string; as: string }`) | [endpoint.vibe:14](../../../../../examples/order/src/kinds/endpoint.vibe#L14) |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Sends`** | type | The event an endpoint sends: the one of its machine's that its step names. (`Extract<Ev, { readonly type: I["does"] }>`) | [endpoint.vibe:17](../../../../../examples/order/src/kinds/endpoint.vibe#L17) |

## Behavior

### `route(bound, decode, send)`

The route of one endpoint. `send` is given only that endpoint's event and a sender of the endpoint's own, and must return the proof that its step was taken: a route cannot answer with the proof of another step, nor send as another.

*Takes `bound` (`Bound<I, In, Ev>`), `decode` (function returning `Effect.Effect<Ev, Undecoded, never>`), and `send` (function returning `E…`); returns `Route<I, Proof, Undecoded` or `Refused, Needs>`.*

- Sets the endpoint to the bound's instance.
- Helper **`sends(event)`** — Returns whether the event's type is the endpoint's does.
- Helper **`sentAs(by)`** — Returns whether the by is the endpoint's as.
- **`answer(id, body, by)`:**
  - Fails with `NotThisSender` if `!sentAs(by)`.
  - When the body is set and the body is not an object or the body is not set or the body is an array:
    - Runs `decode(body)`.
    - Runs `die(`${endpoint.path} accepted non-object body`)`.
  - Runs `decode({ ...body, type: endpoint.does })`.
  - Returns `sends(event) ? try send(id, event, by) : try die(`${endpoint.path} decoded another event …`.

*Source: [endpoint.vibe:30–50](../../../../../examples/order/src/kinds/endpoint.vibe#L30-L50)*

### `idOn(endpoint, pathname)`

*Takes `endpoint` (`Endpoint`) and `pathname` (text); returns optional text.*

- Splits `endpoint.path` on ":id".
- Returns nothing (`undefined`) if the parts' length is not 2.
- Sets `[before, after]` to the parts.
- Returns nothing (`undefined`) if the pathname does not start with before or the pathname does not end with after or the pathname's length is at most `before.length + after.length`.
- Calls `pathname.slice(before.length, pathname.length - after.length)`.
- Returns whether the ID exists and `!id.includes("/") ? id : undefined`.

*Source: [endpoint.vibe:52–59](../../../../../examples/order/src/kinds/endpoint.vibe#L52-L59)*
