# Module Specification: `endpoint.vibe`

- **Source:** `examples/order/src/kinds/endpoint.vibe` (VibeLang (`.vibe` pre-lowering), rev `9778cf138a80`)
- **Coverage:** 6 explained · 0 partial · 0 opaque (6 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `NotThisSender` | payload `{ path: string; as: string }` — *Intent: The caller is signed in as someone other than the one this route is sent as.* | `endpoint.vibe:L14` |
| export interface | `Endpoint` | readonly `method: "Get" \| "Post" \| "Put" \| "Patch" \| "Delete"`, readonly `path: string`, readonly `does: string`, readonly `as: string`, readonly `machine: { readonly spec: string }` — *Intent: An instance of the Endpoint kind, as gen writes one into gen/<name>.ts.* | `endpoint.vibe:L5-L11` |
| type | `Sends` | Extract<Ev, { readonly type: I["does"] }> — *Intent: The event an endpoint sends: the one of its machine's that its step names.* | `endpoint.vibe:L17` |
| export interface | `Route` | readonly `endpoint: I`, readonly `answer: (id: string, body: unknown, by: Sender<string>) => Effect.Effect<Proof,…` — *Intent: A route of the program: an endpoint of the spec, and what a request to it does.* | `endpoint.vibe:L20-L24` |

## Behaviors

### `route` (exported function)

- **Author intent (jsdoc):** The route of one endpoint. `send` is given only that endpoint's event and a sender of the endpoint's own, and must return the proof that its step was taken: a route cannot answer with the proof of another step, nor send as another.
- **Inputs:** `bound: Bound<I, In, Ev>`, `decode: (input: unknown) => Effect.Effect<Ev, Undecoded…`, `send: (id: string, event: Sends<I, Ev>, by: Sender<I[…`
- **Contract (declared/inferred):** Returns `Route<I, Proof, Undecoded | Refused, Needs>`

**Execution sequence:**
1. Sets `endpoint` to `bound.instance`.
2. Sets `sends` to `(event: Ev): event is Sends<I, Ev> => event.type === endpoint.does`.
3. Sets `sentAs` to `(by: Sender<string>): by is Sender<I["as"]> => by === endpoint.as`.
4. **Implements service methods:**
   **Method** `answer(id, body, by)`:
      1. **If** `!sentAs(by)`:
         1. **Fails (typed)** with `new NotThisSender({ path: endpoint.path, as: endpoint.as })`.
      2. **If** `body !== undefined && (typeof body !== "object" || body === null || Array.isArr…`:
         1. Runs `decode(body)`.
         2. Returns result of: Runs `die(`${endpoint.path} accepted non-object body`)`.
      3. Stores as `event`: Runs `decode({ ...body, type: endpoint.does })`.
      4. Returns `sends(event) ? try send(id, event, by) : try die(`${endpoint.path} decoded another event …`.

<details>
<summary>Details & Provenance (`endpoint.vibe:L30-L50`, status: explained)</summary>

- Raw return type: `Route<I, Proof, Undecoded | Refused, Needs>`
- Source span: `examples/order/src/kinds/endpoint.vibe:30-50` (offsets `1388..2521`, hash `83536e8a3f5b`)

</details>

### `idOn` (exported function)

- **Inputs:** `endpoint: Endpoint`, `pathname: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `parts`: Calls `endpoint.path.split(":id")`.
2. **If** `parts.length !== 2`:
   1. Returns `undefined`.
3. Sets `[before, after]` to `parts`.
4. **If** `!pathname.startsWith(before) || !pathname.endsWith(after) || pathname.length <=…`:
   1. Returns `undefined`.
5. Stores as `id`: Calls `pathname.slice(before.length, pathname.length - after.length)`.
6. Returns `id && !id.includes("/") ? id : undefined`.

<details>
<summary>Details & Provenance (`endpoint.vibe:L52-L59`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `examples/order/src/kinds/endpoint.vibe:52-59` (offsets `2523..3001`, hash `fd5b85ac1ade`)

</details>
