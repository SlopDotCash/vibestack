# Module Specification: `main.vibe`

- **Source:** `packages/studio/src/main.vibe` (VibeLang (`.vibe` pre-lowering), rev `231056006ab7`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `(module top-level)` (entrypoint)

- **Contract (declared/inferred):** Type not resolved

**Execution sequence:**
1. Calls `NodeRuntime.runMain(Effect.provide(scoped(serve(cwd, args)), Layer.merge(NodeServices.l…`.

<details>
<summary>Details & Provenance (`main.vibe:L10`, status: explained)</summary>

- Source span: `packages/studio/src/main.vibe:10-10` (offsets `452..576`, hash `d41b2722fd4c`)

</details>
