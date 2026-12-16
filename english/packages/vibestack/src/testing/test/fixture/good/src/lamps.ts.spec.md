# Module Specification: `lamps.ts`

- **Source:** `packages/vibestack/src/testing/test/fixture/good/src/lamps.ts` (TypeScript, rev `8ff9db242c6c`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Lamp` | `mode: "On" \| "Off"`, `flips: number` | `lamps.ts:L4` |
| export error | `Blown` | { key: string } | `lamps.ts:L5` |
| export service | `Lamps` | extends Context.Service<Lamps, { toggle(key: string): Effect.Effect<Lamp, Blown>; get(key: string): Effect.Effect<Lamp>… | `lamps.ts:L7-L10` |

## Behaviors

### `lamps` (exported value)

- **Contract (declared/inferred):** Provides `Lamps`

**Execution sequence:**
1. Stores as `lamps`: Calls `Layer.sync(Lamps, () => { const all = new Map<string, Lamp>(); const get = (key: string…`.

<details>
<summary>Details & Provenance (`lamps.ts:L12-L26`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<Lamps, never, never>`
- Source span: `packages/vibestack/src/testing/test/fixture/good/src/lamps.ts:12-26` (offsets `479..1027`, hash `6d17b61ced7f`)

</details>
