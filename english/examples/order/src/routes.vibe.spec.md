# Module Specification: `routes.vibe`

- **Source:** `examples/order/src/routes.vibe` (VibeLang (`.vibe` pre-lowering), rev `fb7c172b1c0c`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `NoRoute` | payload `{ path: string }` — *Intent: No route of the shop is posted to at this path.* | `routes.vibe:L26` |

## Behaviors

### `send` (effect_function)

- **Inputs:** `id: string`, `event: E`, `by: Sender<(typeof admits)[E["type"]][number]>`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Returns result of: Acquires service `OrderBook` and runs `OrderBook.send(id, event, by)`.

<details>
<summary>Details & Provenance (`routes.vibe:L10-L12`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/order/src/routes.vibe:10-12` (offsets `428..581`, hash `f17e2e020927`)

</details>

### `routes` (exported value)

- **Author intent (jsdoc):** One route for each thing that can be done to an order, each sent as the spec says (spec/index.md, "Story: Reach the shop over HTTP").
- **Contract (declared/inferred):** Returns `any[]`

**Execution sequence:**
1. Sets `routes` to `[ // spec/index.md, "Story: Fill a draft"; spec/index.md, "Story: Change my mind"; …`.

<details>
<summary>Details & Provenance (`routes.vibe:L15-L23`, status: explained)</summary>

- Raw return type: `any[]`
- Source span: `examples/order/src/routes.vibe:15-23` (offsets `724..1483`, hash `8b1120a34466`)

</details>

### `posted` (exported effect_function)

- **Author intent (jsdoc):** What a signed-in caller's POST does: the step of the route at that path, sent as the caller.
- **Inputs:** `pathname: string`, `body: unknown`, `by: Sender<Role>`
- **Contract (declared/inferred):** Returns `any`; may fail with `NoRoute`

**Execution sequence:**
1. **Loops (for-of)** over `const { endpoint, answer } of (yield* $each(routes))`:
   1. Stores as `id`: Calls `idOn(endpoint, pathname)`.
   2. **If** `id !== undefined`:
      1. Returns result of: Runs `answer(id, body, by)`.
2. **Fails (typed)** with `new NoRoute({ path: pathname })`.

<details>
<summary>Details & Provenance (`routes.vibe:L29-L35`, status: explained)</summary>

- Raw Effect type: `Effect<any, NoRoute, never>`
- Source span: `examples/order/src/routes.vibe:29-35` (offsets `1679..1952`, hash `37bafe28d4aa`)

</details>
