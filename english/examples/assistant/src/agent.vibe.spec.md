# agent.vibe

*Source: [examples/assistant/src/agent.vibe](../../../../examples/assistant/src/agent.vibe) · VibeLang · rev `034c09219de4`*

## Types & Contracts

- **`NoAnswer`** *(error)* — payload `{ from: T.Actor }` · [agent.vibe:8](../../../../examples/assistant/src/agent.vibe#L8)
- **`Model`** *(service)* — The model that chooses the agent's actions. What it returns is untrusted. (`choose(shown: T.Seen): unknown!NoAnswer`) · [agent.vibe:11–14](../../../../examples/assistant/src/agent.vibe#L11-L14)
- **`World`** *(service)* — Websites and devices: the biller's answer to a request, the page the browser shows, and what the program does to them. (`bill(request: number): number!NoAnswer`; `page(): T.Page!!`; `perform(delivery: number, carried: T.Effect): void!NoAnswer`) · [agent.vibe:17–25](../../../../examples/assistant/src/agent.vibe#L17-L25)
- **`Said`** *(type)* — What the person can say with a word: the events the spec lets the Person send that carry nothing more. (Bare<SentBy<T.Event, typeof admits, "Person">>) · [agent.vibe:28](../../../../examples/assistant/src/agent.vibe#L28)
- **`Refusal`** *(type)* — Rejected | NotAnEvent | NoAnswer · [agent.vibe:29](../../../../examples/assistant/src/agent.vibe#L29)
- **`Turn`** *(interface)* — Where a turn stopped, and each answer of the model that ended it instead of becoming a choice. (readonly `state: T.Assistant`, readonly `refused: ReadonlyArray<Refusal>`) · [agent.vibe:32–35](../../../../examples/assistant/src/agent.vibe#L32-L35)

## Behavior

### `deliver()`

spec/assistant.md, "Story: Deliver promised effects after a restart"

- Gets the `Machine` service (as `machine`).
- Gets the `World` service (as `world`).
- **For true:**
  - Runs `machine.get()` (as `state`).
  - Computes `first` as `state.pending[0]`.
  - Returns if `first` is missing.
  - If `first.tag` is not "Said", updates `state = ( (yield* $run($try(machine.send({ type: "load", page: try …`.
  - Computes `carried` as `state.pending[0]`.
  - Returns if `carried` is missing.
  - Computes `delivery` as `state.delivered + 1`.
  - Returns if `!canAcknowledge(state, delivery, "World")`.
  - Runs `world.perform(delivery, carried)`.
  - Tries to call `machine.send({ type: "acknowledge", delivery }, sentBy("World"))`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

*Source: [agent.vibe:39–58](../../../../examples/assistant/src/agent.vibe#L39-L58)*

### `observe()`

Offers the rules the page showing now and, for a request still waiting, the biller's answer.

- Gets the `Machine` service (as `machine`).
- Gets the `World` service (as `world`).
- Computes `loaded` as `( (yield* $run($try(machine.send({ type: "load", page: try world.page() }, sentBy("…`.
- Returns `loaded` if `loaded.waiting` is missing or false.
- Tries to returns `( (yield* $run($try(machine.receive({ type: "reply", request: loaded.request, amount: try…`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

*Source: [agent.vibe:61–70](../../../../examples/assistant/src/agent.vibe#L61-L70)*

### `remember(card)`

The card the person saves, sent as the Person (spec/assistant.md, "Only the person saves a card").

*Takes `card: T.SecretCard`; can fail with `Rejected`; requires `Machine`.*

Calls `Machine.send({ type: "saveCard", card }, sentBy("Person"))` on the `Machine` service.

*Source: [agent.vibe:73–75](../../../../examples/assistant/src/agent.vibe#L73-L75)*

### `hear(said)`

What the person said, then the agent's actions until the turn ends or asks the person. `Rejected` refuses what the person said; `NoAnswer` leaves an unconfirmed delivery queued for the next attempt.

*Takes `said: Said`; returns `Turn`.*

- Gets the `Machine` service (as `machine`).
- Gets the `Model` service (as `model`).
- Computes `refused` as `[]`.
- Runs `deliver()`.
- Runs `observe()`.
- Runs `machine.send({ type: said }, sentBy("Person"))`.
- Runs `deliver()`.
- Runs `machine.get()` (as `state`).
- **For state.phase === "Planning":**
  - Updates `state = (yield* $run($catch((()=> { return $gen(function* () { retu…`.
  - Runs `deliver()`.
  - Updates `state = try observe()`.
- Returns `{ state, refused }`.

*Source: [agent.vibe:81–108](../../../../examples/assistant/src/agent.vibe#L81-L108)*
