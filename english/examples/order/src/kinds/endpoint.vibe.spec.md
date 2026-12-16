# endpoint.vibe

*Source: [examples/order/src/kinds/endpoint.vibe](../../../../../examples/order/src/kinds/endpoint.vibe) · VibeLang · rev `9778cf138a80`*

## Types & Contracts

- **`NotThisSender`** *(error)* — The caller is signed in as someone other than the one this route is sent as. (payload `{ path: string; as: string }`) · [endpoint.vibe:14](../../../../../examples/order/src/kinds/endpoint.vibe#L14)
- **`Endpoint`** *(interface)* — An instance of the Endpoint kind, as gen writes one into gen/<name>.ts. (readonly `method: "Get" | "Post" | "Put" | "Patch" | "Delete"`, readonly `path: string`, readonly `does: string`, readonly `as: string`, readonly `machine: { readonly spec: string }`) · [endpoint.vibe:5–11](../../../../../examples/order/src/kinds/endpoint.vibe#L5-L11)
- **`Sends`** *(type)* — The event an endpoint sends: the one of its machine's that its step names. (Extract<Ev, { readonly type: I["does"] }>) · [endpoint.vibe:17](../../../../../examples/order/src/kinds/endpoint.vibe#L17)
- **`Route`** *(interface)* — A route of the program: an endpoint of the spec, and what a request to it does. (readonly `endpoint: I`, readonly `answer: (id: string, body: unknown, by: Sender<string>) => Effect.Effect<Proof,…`) · [endpoint.vibe:20–24](../../../../../examples/order/src/kinds/endpoint.vibe#L20-L24)

## Behavior

### `route(bound, decode, send)`

The route of one endpoint. `send` is given only that endpoint's event and a sender of the endpoint's own, and must return the proof that its step was taken: a route cannot answer with the proof of another step, nor send as another.

*Takes `bound` (`Bound<I, In, Ev>`), `decode` (`(input: unknown) => Effect.Effect<Ev, Undecoded, never>`), and `send` (`(id: string, event: Sends<I, Ev>, by: Sender<I["as"]>) => E…`); returns `Route<I, Proof, Undecoded | Refused, Needs>`.*

- Sets `endpoint` to `bound.instance`.
- Sets `sends` to `(event: Ev): event is Sends<I, Ev> => event.type === endpoint.does`.
- Sets `sentAs` to `(by: Sender<string>): by is Sender<I["as"]> => by === endpoint.as`.
- **`answer(id, body, by)`:**
  - Fails with `NotThisSender` (`{ path: endpoint.path, as: endpoint.as }`) if `!sentAs(by)`.
  - **If** `body` is present and `body` is not an object or `body` is null or `Array.isArray(body)`:
    - Runs `decode(body)`.
    - Runs `die(`${endpoint.path} accepted non-object body`)`.
  - Runs `decode({ ...body, type: endpoint.does })` (as `event`).
  - Returns `sends(event) ? try send(id, event, by) : try die(`${endpoint.path} decoded another event …`.

*Source: [endpoint.vibe:30–50](../../../../../examples/order/src/kinds/endpoint.vibe#L30-L50)*

### `idOn(endpoint, pathname)`

*Takes `endpoint` (`Endpoint`) and `pathname` (`string`); returns `string | undefined`.*

- Calls `endpoint.path.split(":id")` (as `parts`).
- Returns `undefined` if `parts.length` is not `2`.
- Sets `[before, after]` to `parts`.
- Returns `undefined` if `pathname` does not start with `before` or `pathname` does not end with `after` or `pathname.length` is at most `before.length + after.length`.
- Calls `pathname.slice(before.length, pathname.length - after.length)` (as `id`).
- Returns `id && !id.includes("/") ? id : undefined`.

*Source: [endpoint.vibe:52–59](../../../../../examples/order/src/kinds/endpoint.vibe#L52-L59)*
