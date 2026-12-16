# lamps.ts

*Source: [packages/vibestack/src/testing/test/fixture/good/src/lamps.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts) · TypeScript · rev `8ff9db242c6c`*

## Overview

```mermaid
flowchart LR
    lamps["lamps"]
    Lamp["Lamp"]
    Lamps[("Lamps")]
    lamps --> Lamp
    lamps --> Lamps
```

## Data Shapes & Contracts

### `Lamp` *(Data Shape)* · [lamps.ts:4](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L4)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **mode** | "On" or "Off" | required |
| **flips** | number | required |

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`Lamps`** | extends Context.Service<Lamps, { toggle(key: string): Effect.Effect<Lamp, Blown>; get(key: string): Effect.Effect<Lamp>… | [lamps.ts:7–10](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L7-L10) |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`Blown`** | { key: string } | [lamps.ts:5](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L5) |

## Behavior

### `lamps`

*Provides `Lamps`.*

Calls `Layer.sync(Lamps, () => { const all = new Map<string, Lamp>(); const get = (key: string…`.

*Source: [lamps.ts:12–26](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L12-L26)*
