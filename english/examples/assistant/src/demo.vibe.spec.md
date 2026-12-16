# Module Specification: `demo.vibe`

- **Source:** `examples/assistant/src/demo.vibe` (VibeLang (`.vibe` pre-lowering), rev `3b916299fd18`)
- **Coverage:** 4 explained · 2 partial · 0 opaque (6 declarations)

## Behaviors

### `toJson` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Runs protected scope** with failure handling:
   1. Returns result of: Calls `JSON.stringify(value)`.
   **On failure** (`any exception`):
      1. Returns `"null"`.

<details>
<summary>Details & Provenance (`demo.vibe:L8`, status: explained)</summary>

- Raw return type: `string`
- Source span: `examples/assistant/src/demo.vibe:8-8` (offsets `451..558`, hash `8edfaaae9a11`)

</details>

### `why` (function)

- **Inputs:** `refusal: Refusal`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **[Opaque expression]** `void refusal` (`demo.vibe:L1-L11`).
2. **If** `refusal is Rejected`:
   1. Returns ``the rules refuse ${toJson(refusal.event)} from the ${refusal.by}``.
3. **If** `refusal is NotAnEvent`:
   1. Returns ``${toJson(refusal.input)} is not an event``.
4. **If** `refusal is NoAnswer`:
   1. Returns ``no answer from the ${refusal.from}``.
5. Returns result of: Calls `$noMatch(refusal)`.

<details>
<summary>Details & Provenance (`demo.vibe:L10-L16`, status: partial)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/src/demo.vibe:10-16` (offsets `560..834`, hash `ff07a7e49d2c`)

</details>

### `shown` (function)

- **Inputs:** `carried: T.Effect`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. **[Opaque expression]** `void carried.tag` (`demo.vibe:L15-L19`).
2. **If** `carried.tag === "Said"`:
   1. Returns ``said "${carried.text}"``.
3. **If** `carried.tag === "Filled"`:
   1. Returns ``typed the card into the ${carried.page} page``.
4. **If** `carried.tag === "Submitted"`:
   1. Returns ``paid ${carried.amount} on the ${carried.page} page``.
5. Returns result of: Calls `$noMatch(carried.tag)`.

<details>
<summary>Details & Provenance (`demo.vibe:L18-L24`, status: partial)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/src/demo.vibe:18-24` (offsets `836..1094`, hash `80c71e7acf90`)

</details>

### `say` (effect_function)

- **Inputs:** `said: Said`
- **Contract (declared/inferred):** Returns `void`; no typed Effect failures

**Execution sequence:**
1. Stores as `lines`: **Runs protected scope** with failure handling:
   1. Stores as `{ state, refused }`: Runs `hear(said)`.
   2. Returns `[`✓ ${said.padEnd(8)} ${state.phase}, bill ${toJson(state.bill)}`, ...refused.map((refusa…`.
   **On failure** (`any failure`): handles via `(error) => [`✗ ${said.padEnd(8)} ${why(error)}`]`.
2. Logs `lines.join("\n")`.

<details>
<summary>Details & Provenance (`demo.vibe:L26-L34`, status: explained)</summary>

- Raw Effect type: `Effect<void, never, never>`
- Source span: `examples/assistant/src/demo.vibe:26-34` (offsets `1103..1429`, hash `8b75be34c517`)

</details>

### `main` (effect_function)

- **Contract (declared/inferred):** Returns `void`; may fail with `any`; requires `any`

**Execution sequence:**
1. Sets `scene` to `{ page: "Genuine", bills: [5], done: [], receipts: new Set() }`.
2. Runs `Effect.provide([machine(), scriptedWorld(scene), scriptedModel(["Lookup", "Review", "Fi…`.
3. Logs ``the program ${scene.done.map(shown).jo…`.

<details>
<summary>Details & Provenance (`demo.vibe:L34-L43`, status: explained)</summary>

- Raw Effect type: `Effect<void, any, any>`
- Source span: `examples/assistant/src/demo.vibe:34-43` (offsets `1430..1916`, hash `3eb3b01dde17`)

</details>

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `NodeRuntime.runMain(main())`.

<details>
<summary>Details & Provenance (`demo.vibe:L43`, status: explained)</summary>

- Source span: `examples/assistant/src/demo.vibe:43-43` (offsets `1916..1943`, hash `26db374ab164`)

</details>
