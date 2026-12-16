# Module Specification: `clients.ts`

- **Source:** `examples/fullstack/src/web/components/clients.ts` (TypeScript, rev `507c6bdae099`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `synced` (exported value)

- **Author intent (jsdoc):** Online and in step with the server.
- **Contract (declared/inferred):** Returns `Client`

**Execution sequence:**
1. Sets `synced` to `{ confirmed: [{ id: "a-1", title: "milk", done: true, deleted: false }, { id: "a-2"…`.

<details>
<summary>Details & Provenance (`clients.ts:L5-L8`, status: explained)</summary>

- Raw return type: `Client`
- Source span: `examples/fullstack/src/web/components/clients.ts:5-8` (offsets `155..381`, hash `9463bc774a5a`)

</details>

### `offline` (exported value)

- **Author intent (jsdoc):** Offline, with a to-do the server has not heard of, after the server refused an edit.
- **Contract (declared/inferred):** Returns `Client`

**Execution sequence:**
1. Sets `offline` to `{ ...synced, online: false, made: 3, refusals: 1, pending: [{ seq: 3, op: { tag: "C…`.

<details>
<summary>Details & Provenance (`clients.ts:L11`, status: explained)</summary>

- Raw return type: `Client`
- Source span: `examples/fullstack/src/web/components/clients.ts:11-11` (offsets `475..630`, hash `c9b3c6831e79`)

</details>
