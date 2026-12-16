# Module Specification: `actors.auth.vibe`

- **Source:** `examples/assistant/src/actors.auth.vibe` (VibeLang (`.vibe` pre-lowering), rev `fd446cade2c0`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `sentBy` (exported function)

- **Author intent (jsdoc):** Who an event is from: the one place this package makes a sender. The program knows it from the service the event came through, the person's interface, the model or the outside world, and never from what was said.
- **Inputs:** `actor: By`
- **Contract (declared/inferred):** Returns `Sender<By>`

**Execution sequence:**
1. Returns result of: Calls `authenticated(actor)`.

<details>
<summary>Details & Provenance (`actors.auth.vibe:L9`, status: explained)</summary>

- Raw return type: `Sender<By>`
- Source span: `examples/assistant/src/actors.auth.vibe:9-9` (offsets `393..494`, hash `6a25759aae31`)

</details>
