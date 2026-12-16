# Module Specification: `via.auth.vibe`

- **Source:** `template/apps/app/src/via.auth.vibe` (VibeLang (`.vibe` pre-lowering), rev `c459452a1d98`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `arrived` (exported function)

- **Inputs:** `by: By`
- **Contract (declared/inferred):** Returns `Sender<By>`

**Execution sequence:**
1. Returns result of: Calls `authenticated(by)`.

<details>
<summary>Details & Provenance (`via.auth.vibe:L5`, status: explained)</summary>

- Raw return type: `Sender<By>`
- Source span: `template/apps/app/src/via.auth.vibe:5-5` (offsets `211..305`, hash `14848ced6bcb`)

</details>
