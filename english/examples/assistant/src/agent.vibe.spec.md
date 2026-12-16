# agent.vibe

*Source: [examples/assistant/src/agent.vibe](../../../../examples/assistant/src/agent.vibe) · VibeLang · rev `034c09219de4`*

## Overview

```mermaid
flowchart LR
    deliver["deliver"]
    World[("World")]
    observe["observe"]
    hear["hear"]
    Model[("Model")]
    deliver --> World
    observe --> World
    hear --> Model
    hear --> deliver
    hear --> observe
```

## Data Shapes & Contracts

### `Turn` *(Data Shape)* · [agent.vibe:32–35](../../../../examples/assistant/src/agent.vibe#L32-L35)

Where a turn stopped, and each answer of the model that ended it instead of becoming a choice.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **state** | `T.Assistant` | required, read-only |
| **refused** | list of `Refusal` | required, read-only |

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`Model`** | The model that chooses the agent's actions. What it returns is untrusted. — `choose(shown: T.Seen): unknown!NoAnswer` | [agent.vibe:11–14](../../../../examples/assistant/src/agent.vibe#L11-L14) |
| **`World`** | Websites and devices: the biller's answer to a request, the page the browser shows, and what the program does to them. — `bill(request: number): number!NoAnswer`; `page(): T.Page!!`; `perform(delivery: number, carried: T.Effect): void!NoAnswer` | [agent.vibe:17–25](../../../../examples/assistant/src/agent.vibe#L17-L25) |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`NoAnswer`** | payload `{ from: T.Actor }` | [agent.vibe:8](../../../../examples/assistant/src/agent.vibe#L8) |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Said`** | type | What the person can say with a word: the events the spec lets the Person send that carry nothing more. (`Bare<SentBy<T.Event, typeof admits, "Person">>`) | [agent.vibe:28](../../../../examples/assistant/src/agent.vibe#L28) |
| **`Refusal`** | type | `Rejected` or `NotAnEvent` or `NoAnswer` | [agent.vibe:29](../../../../examples/assistant/src/agent.vibe#L29) |

## Behavior

### `deliver()`

spec/assistant.md, "Story: Deliver promised effects after a restart"

```mermaid
flowchart TD
    s1(["deliver"])
    s2["Acquires service Machine"]
    s1 --> s2
    s3["Acquires service World"]
    s2 --> s3
    s4["For true"]
    s3 --> s4
```

- Obtains the `Machine` service.
- Obtains the `World` service.
- While true exists:
  - Runs `machine.get()`.
  - Sets the first to `state.pending[0]`.
  - Returns if the first is missing.
  - If the first's tag is not "Said", updates the state to `( (try machine.send({ type: "load", page: try world.page() …`.
  - Sets the carried to `state.pending[0]`.
  - Returns if the carried is missing.
  - Sets the delivery to `state.delivered + 1`.
  - Returns if `!canAcknowledge(state, delivery, "World")`.
  - Runs `world.perform(delivery, carried)`.
  - Tries to call `machine.send({ type: "acknowledge", delivery }, sentBy("World"))`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

*Source: [agent.vibe:39–58](../../../../examples/assistant/src/agent.vibe#L39-L58)*

### `observe()`

Offers the rules the page showing now and, for a request still waiting, the biller's answer.

- Obtains the `Machine` service.
- Obtains the `World` service.
- Sets the loaded to `( (try machine.send({ type: "load", page: try world.page() }, sentBy("World")))))).…`.
- Returns the loaded if the loaded's waiting is missing.
- Tries to returns `( (try machine.receive({ type: "reply", request: loaded.request, amount: try world.bill(l…`; if that fails, returns `Effect.succeed((<$catchResult,>($catchHandler: (error: typeof $catchError) => $catchResult) => $catchHa…`.

*Source: [agent.vibe:61–70](../../../../examples/assistant/src/agent.vibe#L61-L70)*

### `remember(card)`

The card the person saves, sent as the Person (spec/assistant.md, "Only the person saves a card").

*Takes `card` (`T.SecretCard`); can fail with `Rejected`; requires `Machine`.*

Calls `Machine.send({ type: "saveCard", card }, sentBy("Person"))` on the `Machine` service.

*Source: [agent.vibe:73–75](../../../../examples/assistant/src/agent.vibe#L73-L75)*

### `hear(said)`

What the person said, then the agent's actions until the turn ends or asks the person. `Rejected` refuses what the person said; `NoAnswer` leaves an unconfirmed delivery queued for the next attempt.

*Takes `said` (`Said`); returns `Turn`.*

- Obtains the `Machine` service.
- Obtains the `Model` service.
- Sets the refused to an empty list.
- Runs `deliver()`.
- Runs `observe()`.
- Runs `machine.send({ type: said }, sentBy("Person"))`.
- Runs `deliver()`.
- Runs `machine.get()`.
- While the state's phase is "Planning":
  - Updates the state to `(yield* $run($catch((()=> { return $gen(function* () { retu…`.
  - Runs `deliver()`.
  - Updates the state to `try observe()`.
- Returns `state` and `refused`.

*Source: [agent.vibe:81–108](../../../../examples/assistant/src/agent.vibe#L81-L108)*
