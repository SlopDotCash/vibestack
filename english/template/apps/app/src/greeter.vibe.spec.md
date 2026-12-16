# Module Specification: `greeter.vibe`

- **Source:** `template/apps/app/src/greeter.vibe` (VibeLang (`.vibe` pre-lowering), rev `091ae4b167c4`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `greeter` (exported value)

- **Author intent (jsdoc):** The greeter, kept under "greeter".
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `greeter`: Calls `stored("greeter")`.

<details>
<summary>Details & Provenance (`greeter.vibe:L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/greeter.vibe:8-8` (offsets `381..421`, hash `fefa5dab8fc3`)

</details>

### `typed` (exported effect_function)

- **Author intent (jsdoc):** An event typed into the page; like any input, it is decoded before the rules see it.
- **Inputs:** `input: unknown`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `machine`: Acquires service `Machine`.
2. Returns result of: Runs `machine.receive(input, arrived("Typed"))`.

<details>
<summary>Details & Provenance (`greeter.vibe:L11-L14`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `template/apps/app/src/greeter.vibe:11-14` (offsets `515..647`, hash `5e02744949be`)

</details>

### `linked` (exported effect_function)

- **Author intent (jsdoc):** An event from the link the page was opened with (link.ts).
- **Inputs:** `input: unknown`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `machine`: Acquires service `Machine`.
2. Returns result of: Runs `machine.receive(input, arrived("Linked"))`.

<details>
<summary>Details & Provenance (`greeter.vibe:L17-L20`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `template/apps/app/src/greeter.vibe:17-20` (offsets `715..849`, hash `bdd528876d0b`)

</details>
