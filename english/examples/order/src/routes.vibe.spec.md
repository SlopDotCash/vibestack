# routes.vibe

*Source: [examples/order/src/routes.vibe](../../../../examples/order/src/routes.vibe) · VibeLang · rev `fb7c172b1c0c`*

## Types & Contracts

- **`NoRoute`** *(error)* — No route of the shop is posted to at this path. (payload `{ path: string }`) · [routes.vibe:26](../../../../examples/order/src/routes.vibe#L26)

## Behavior

### `send(id, event, by)`

*Takes `id` (`string`), `event` (`E`), and `by` (`Sender<(typeof admits)[E["type"]][number]>`).*

Calls `OrderBook.send(id, event, by)` on the `OrderBook` service.

*Source: [routes.vibe:10–12](../../../../examples/order/src/routes.vibe#L10-L12)*

### `routes`

One route for each thing that can be done to an order, each sent as the spec says (spec/index.md, "Story: Reach the shop over HTTP").

*Returns `any[]`.*

Sets `routes` to `[ // spec/index.md, "Story: Fill a draft"; spec/index.md, "Story: Change my mind"; …`.

*Source: [routes.vibe:15–23](../../../../examples/order/src/routes.vibe#L15-L23)*

### `posted(pathname, body, by)`

What a signed-in caller's POST does: the step of the route at that path, sent as the caller.

*Takes `pathname` (`string`), `body`, and `by` (`Sender<Role>`); can fail with `NoRoute`.*

- **For each `{ endpoint, answer }` in `(yield* $each(routes))`:**
  - Calls `idOn(endpoint, pathname)` (as `id`).
  - If `id` is present, runs `answer(id, body, by)`.
- Fails with `NoRoute` (`{ path: pathname }`).

*Source: [routes.vibe:29–35](../../../../examples/order/src/routes.vibe#L29-L35)*
