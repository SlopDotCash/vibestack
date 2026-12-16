# app.ts

*Source: [template/apps/app/test/drivers/app.ts](../../../../../../template/apps/app/test/drivers/app.ts) · TypeScript · rev `6dfe8a210b31`*

## Overview

```mermaid
flowchart LR
    saidLayer["saidLayer"]
    Said[("Said")]
    refused["refused"]
    receive["receive"]
    driver["driver"]
    saidLayer --> Said
    refused --> Said
    receive --> Said
    receive --> refused
    driver --> Said
```

## Data Shapes & Contracts

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`Said`** | extends Context.Service<Said, Ref.Ref<Greeted["out"]>>()("Said") | [app.ts:11](../../../../../../template/apps/app/test/drivers/app.ts#L11) |

## Behavior

### `saidLayer`

*Provides `Said`.*

Calls `Layer.effect(Said, Ref.make<Greeted["out"]>([]))`.

*Source: [app.ts:12](../../../../../../template/apps/app/test/drivers/app.ts#L12)*

### `refused()`

*Returns `"refused"`; requires `Said`.*

Runs `Said.use((said) => Ref.set(said, []))` through `Effect.as("refused" as const)`.

*Source: [app.ts:14](../../../../../../template/apps/app/test/drivers/app.ts#L14)*

### `receive(_key, input, by?)`

What the shell did with `input` from `by`: a refusal by the rules or the decoder is "refused", any other failure stays one.

*Takes `_key` (text), `input`, and optional `by`.*

Runs `(by === "Linked" ? linked : typed)(input)` through `Effect.flatMap(({ out }) => Said.use((said) => Ref.set(said, ou… → Effect.catchTags({ Rejected: refused, NotAnEvent: refused })`.

*Source: [app.ts:16–20](../../../../../../template/apps/app/test/drivers/app.ts#L16-L20)*

### `observe()`

The greeter as stored; nothing is stored until someone is greeted.

*Can fail with `KeyValueStore.KeyValueStoreError`; requires `KeyValueStore.KeyValueStore`.*

Delegates to `Effect.map(KeyValueStore.KeyValueStore.use((store) => store.get("greeter")), (found) =>…`.

*Source: [app.ts:23](../../../../../../template/apps/app/test/drivers/app.ts#L23)*

### `driver`

Calls `effectDriver<Event, Greeter | null, Machine | KeyValueStore.KeyValueStore | Said, unkno…`.

*Source: [app.ts:25–28](../../../../../../template/apps/app/test/drivers/app.ts#L25-L28)*

### `options`

One greeter, so one key; the initial greeter is the empty store.

| Key | Value |
| :--- | :--- |
| `keys` | ["greeter"] |
| `view` | (g) => g.count === 0 ? null : g |

*Source: [app.ts:31](../../../../../../template/apps/app/test/drivers/app.ts#L31)*
