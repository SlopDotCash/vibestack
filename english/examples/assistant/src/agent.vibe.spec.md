# Module Specification: `agent.vibe`

- **Source:** `examples/assistant/src/agent.vibe` (VibeLang (`.vibe` pre-lowering), rev `034c09219de4`)
- **Coverage:** 10 explained · 0 partial · 0 opaque (10 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `NoAnswer` | payload `{ from: T.Actor }` | `agent.vibe:L8` |
| export service | `Model` | `choose(shown: T.Seen): unknown!NoAnswer` — *Intent: The model that chooses the agent's actions. What it returns is untrusted.* | `agent.vibe:L11-L14` |
| export service | `World` | `bill(request: number): number!NoAnswer`; `page(): T.Page!!`; `perform(delivery: number, carried: T.Effect): void!NoAnswer` — *Intent: Websites and devices: the biller's answer to a request, the page the browser shows, and what the program does to them.* | `agent.vibe:L17-L25` |
| export type | `Said` | Bare<SentBy<T.Event, typeof admits, "Person">> — *Intent: What the person can say with a word: the events the spec lets the Person send that carry nothing more.* | `agent.vibe:L28` |
| export type | `Refusal` | Rejected \| NotAnEvent \| NoAnswer | `agent.vibe:L29` |
| export interface | `Turn` | readonly `state: T.Assistant`, readonly `refused: ReadonlyArray<Refusal>` — *Intent: Where a turn stopped, and each answer of the model that ended it instead of becoming a choice.* | `agent.vibe:L32-L35` |

## Behaviors

### `deliver` (exported effect_function)

- **Author intent (comment):** spec/assistant.md, "Story: Deliver promised effects after a restart"
- **Contract (declared/inferred):** Returns `void`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `machine`: Acquires service `Machine`.
2. Stores as `world`: Acquires service `World`.
3. **Loops (while)** over `true`:
   1. Stores as `state`: Runs `machine.get()`.
   2. Sets `first` to `state.pending[0]`.
   3. **If** `first === undefined`:
      1. Returns `void`.
   4. **If** `first.tag !== "Said"`:
      1. Mutates state: state = ( (yield* $run($try(machine.send({ type: "load", page: try ….
   5. Sets `carried` to `state.pending[0]`.
   6. **If** `carried === undefined`:
      1. Returns `void`.
   7. Sets `delivery` to `state.delivered + 1`.
   8. **If** `!canAcknowledge(state, delivery, "World")`:
      1. Returns `void`.
   9. Runs `world.perform(delivery, carried)`.
   10. **Runs protected scope** with failure handling:
      1. Calls `machine.send({ type: "acknowledge", delivery }, sentBy("World"))`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

<details>
<summary>Details & Provenance (`agent.vibe:L39-L58`, status: explained)</summary>

- Raw Effect type: `Effect<void, any, any>`
- Source span: `examples/assistant/src/agent.vibe:39-58` (offsets `1824..2826`, hash `75d45c374deb`)

</details>

### `observe` (effect_function)

- **Author intent (jsdoc):** Offers the rules the page showing now and, for a request still waiting, the biller's answer.
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `machine`: Acquires service `Machine`.
2. Stores as `world`: Acquires service `World`.
3. Sets `loaded` to `( (yield* $run($try(machine.send({ type: "load", page: try world.page() }, sentBy("…`.
4. **If** `!loaded.waiting`:
   1. Returns `loaded`.
5. Returns result of: **Runs protected scope** with failure handling:
   1. Returns `( (yield* $run($try(machine.receive({ type: "reply", request: loaded.request, amount: try…`.
   **On failure** (`any failure`): handles via `($catchError => Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

<details>
<summary>Details & Provenance (`agent.vibe:L61-L70`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `examples/assistant/src/agent.vibe:61-70` (offsets `2935..3465`, hash `5f3c8dd41568`)

</details>

### `remember` (exported effect_function)

- **Author intent (jsdoc):** The card the person saves, sent as the Person (spec/assistant.md, "Only the person saves a card").
- **Inputs:** `card: T.SecretCard`
- **Contract (declared/inferred):** Returns `void`; may fail with `Rejected`; requires `Machine`

**Execution sequence:**
1. Acquires service `Machine` and runs `Machine.send({ type: "saveCard", card }, sentBy("Person"))`.

<details>
<summary>Details & Provenance (`agent.vibe:L73-L75`, status: explained)</summary>

- Raw Effect type: `Effect<void, Rejected, Machine>`
- Source span: `examples/assistant/src/agent.vibe:73-75` (offsets `3573..3722`, hash `82ad2a957f29`)

</details>

### `hear` (exported effect_function)

- **Author intent (jsdoc):** What the person said, then the agent's actions until the turn ends or asks the person. `Rejected` refuses what the person said; `NoAnswer` leaves an unconfirmed delivery queued for the next attempt.
- **Inputs:** `said: Said`
- **Contract (declared/inferred):** Returns `Turn`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `machine`: Acquires service `Machine`.
2. Stores as `model`: Acquires service `Model`.
3. Sets `refused` to `[]`.
4. Runs `deliver()`. *(callee intent: spec/assistant.md, "Story: Deliver promised effects after a restart")*
5. Runs `observe()`. *(callee intent: Offers the rules the page showing now and, for a request still waiting, the biller's answer.)*
6. Runs `machine.send({ type: said }, sentBy("Person"))`.
7. Runs `deliver()`. *(callee intent: spec/assistant.md, "Story: Deliver promised effects after a restart")*
8. Stores as `state`: Runs `machine.get()`.
9. **Loops (while)** over `state.phase === "Planning"`:
   1. Mutates state: state = (yield* $run($catch((()=> { return $gen(function* () { retu….
   2. Runs `deliver()`. *(callee intent: spec/assistant.md, "Story: Deliver promised effects after a restart")*
   3. Mutates state: state = try observe().
10. Returns `{ state, refused }`.

<details>
<summary>Details & Provenance (`agent.vibe:L81-L108`, status: explained)</summary>

- Raw Effect type: `Effect<Turn, any, any>`
- Source span: `examples/assistant/src/agent.vibe:81-108` (offsets `3937..5357`, hash `4e17b71cbced`)

</details>
