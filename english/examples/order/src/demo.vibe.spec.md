# Module Specification: `demo.vibe`

- **Source:** `examples/order/src/demo.vibe` (VibeLang (`.vibe` pre-lowering), rev `b810d4cd3e97`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `repeatText` (function)

- **Inputs:** `s: string`, `n: number`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `s.repeat(n)`.
   **On failure** (`any exception`):
      1. Returns `""`.

<details>
<summary>Details & Provenance (`demo.vibe:L18`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/order/src/demo.vibe:18-18` (offsets `608..711`, hash `a39ac4924a00`)

</details>

### `paidBar` (function)

- **Inputs:** `o: Order`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `filled` to `o.due ? Math.round((10 * o.paid) / o.due) : 0`.
2. Returns ``${repeatText("█", filled)}${repeatText("░", 10 - filled)} ${o.paid}/${o.due}``.

<details>
<summary>Details & Provenance (`demo.vibe:L20-L23`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/order/src/demo.vibe:20-23` (offsets `713..897`, hash `fe7398b9e66e`)

</details>

### `main` (effect_function)

- **Contract (declared/inferred):** Returns `void`; may fail with `any`; requires `any`

**Execution sequence:**
1. Runs `Effect.provide(OrderBookMemory)($gen(function* () { for (const { type, ...carried } of …`.

<details>
<summary>Details & Provenance (`demo.vibe:L1-L42`, status: explained)</summary>

- Raw Effect type: `Effect<void, any, any>`
- Source span: `examples/order/src/demo.vibe:1-42` (offsets `0..1524`, hash `cb215af4fc7c`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `NodeRuntime.runMain(main())`.

<details>
<summary>Details & Provenance (`demo.vibe:L42`, status: explained)</summary>

- Source span: `examples/order/src/demo.vibe:42-42` (offsets `1526..1549`, hash `51a5c0b581e8`)

</details>
