# Module Specification: `sign-in.auth.vibe`

- **Source:** `examples/dashboard/src/sign-in.auth.vibe` (VibeLang (`.vibe` pre-lowering), rev `2d24ae5e137b`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `signedIn` (exported function)

- **Author intent (comment):** spec/tracker.md, "Story: Edit the spreadsheet directly"
- **Inputs:** `name: string`
- **Contract (declared/inferred):** Returns `Sender<string>`

**Execution sequence:**
1. Returns result of: Calls `authenticated(name)`.

<details>
<summary>Details & Provenance (`sign-in.auth.vibe:L9`, status: explained)</summary>

- Raw return type: `Sender<string>`
- Source span: `examples/dashboard/src/sign-in.auth.vibe:9-9` (offsets `444..529`, hash `c583ac35b7fe`)

</details>
