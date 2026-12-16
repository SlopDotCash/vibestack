# Module Specification: `scripted.vibe`

- **Source:** `examples/assistant/src/scripted.vibe` (VibeLang (`.vibe` pre-lowering), rev `6e4c8e2df705`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Scene` | `page: T.Page`, `bills: number[]`, readonly `done: T.Effect[]`, readonly `receipts: Set<number>` — *Intent: What the world shows and answers, which a script may change between turns, and what was done to it.* | `scripted.vibe:L17-L22` |

## Behaviors

### `scriptedModel` (exported effect_function)

- **Author intent (jsdoc):** Says each of `answers` once, in order, then stops answering.
- **Inputs:** `answers: ReadonlyArray<unknown>`
- **Contract (declared/inferred):** Provides `unknown`

**Execution sequence:**
1. Sets `left` to `[...answers]`.
2. Returns result of: Calls `Layer.succeed(Model, { choose() { return $gen(function* () { if (left.length === 0) ret…`.

<details>
<summary>Details & Provenance (`scripted.vibe:L6-L14`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, never, never>`
- Source span: `examples/assistant/src/scripted.vibe:6-14` (offsets `280..532`, hash `a47922102bf9`)

</details>

### `scriptedWorld` (exported effect_function)

- **Inputs:** `scene: Scene`
- **Contract (declared/inferred):** Provides `unknown`

**Execution sequence:**
1. Returns result of: Calls `Layer.succeed(World, { page: () => sync(() => scene.page), bill() { return $gen(functio…`.

<details>
<summary>Details & Provenance (`scripted.vibe:L24-L40`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<unknown, never, never>`
- Source span: `examples/assistant/src/scripted.vibe:24-40` (offsets `763..1482`, hash `dc685485c8ba`)

</details>
