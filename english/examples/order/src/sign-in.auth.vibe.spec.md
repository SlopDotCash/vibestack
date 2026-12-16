# Module Specification: `sign-in.auth.vibe`

- **Source:** `examples/order/src/sign-in.auth.vibe` (VibeLang (`.vibe` pre-lowering), rev `3ca374c0c0d5`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `signedIn` (exported function)

- **Author intent (jsdoc):** Who a caller of the order book is: the one place this package makes a sender. The program that hosts the book names the caller from how they signed in, a session or a token, and never from what they sent.
- **Inputs:** `by: By`
- **Contract (declared/inferred):** Returns `Sender<By>`

**Execution sequence:**
1. Returns result of: Calls `authenticated(by)`.

<details>
<summary>Details & Provenance (`sign-in.auth.vibe:L9`, status: explained)</summary>

- Raw return type: `Sender<By>`
- Source span: `examples/order/src/sign-in.auth.vibe:9-9` (offsets `416..512`, hash `086406bede36`)

</details>
