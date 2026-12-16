# lamps.ts

*Source: [packages/vibestack/src/testing/test/fixture/good/src/lamps.ts](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts) · TypeScript · rev `8ff9db242c6c`*

## Types & Contracts

- **`Lamp`** *(interface)* — `mode: "On" | "Off"`, `flips: number` · [lamps.ts:4](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L4)
- **`Blown`** *(error)* — { key: string } · [lamps.ts:5](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L5)
- **`Lamps`** *(service)* — extends Context.Service<Lamps, { toggle(key: string): Effect.Effect<Lamp, Blown>; get(key: string): Effect.Effect<Lamp>… · [lamps.ts:7–10](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L7-L10)

## Behavior

### `lamps`

*Provides `Lamps`.*

Calls `Layer.sync(Lamps, () => { const all = new Map<string, Lamp>(); const get = (key: string…` (as `lamps`).

*Source: [lamps.ts:12–26](../../../../../../../../../packages/vibestack/src/testing/test/fixture/good/src/lamps.ts#L12-L26)*
