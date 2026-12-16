# Module Specification: `assistant.ts`

- **Source:** `examples/assistant/test/drivers/assistant.ts` (TypeScript, rev `412eb358e1e4`)
- **Coverage:** 9 explained · 0 partial · 0 opaque (9 declarations)

## Behaviors

### `directory` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `directory`: Calls `mkdtempSync(join(tmpdir(), "assistant-"))`.

<details>
<summary>Details & Provenance (`assistant.ts:L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/test/drivers/assistant.ts:15-15` (offsets `851..911`, hash `2a9f6af5af32`)

</details>

### `file` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `file`: Builds path from `directory` / `"assistant.json"`.

<details>
<summary>Details & Provenance (`assistant.ts:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/test/drivers/assistant.ts:16-16` (offsets `912..959`, hash `bc515b73a589`)

</details>

### `node` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `node`: Calls `ManagedRuntime.make(NodeServices.layer)`.

<details>
<summary>Details & Provenance (`assistant.ts:L17`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/assistant/test/drivers/assistant.ts:17-17` (offsets `960..1013`, hash `2f5491188bad`)

</details>

### `open` (function)

- **Contract (declared/inferred):** Returns `Promise<unknown>`

**Execution sequence:**
1. Returns result of: Calls `node.runPromise(opened(file))`.

<details>
<summary>Details & Provenance (`assistant.ts:L18`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `examples/assistant/test/drivers/assistant.ts:18-18` (offsets `1014..1063`, hash `521d780f494b`)

</details>

### `outcome` (function)

- **Author intent (jsdoc):** What the machine did with an event, and what it output; a refusal by the rules or the decoder outputs nothing.
- **Inputs:** `send: Effect.Effect<Chosen, { _tag: string }>`, `restart: boolean`
- **Contract (declared/inferred):** Asynchronously returns `Promise<"accepted" | "refused">`

**Execution sequence:**
1. Sets `refused` to `() => Effect.succeed({ did: "refused" as const, out: [] })`.
2. Stores as `done`: Awaits `node.runPromise(send.pipe( Effect.map((chosen) => ({ did: "accepted" as const, out: cho…`.
3. Mutates state: out = done.out.
4. **If** `done.did === "accepted" && restart`:
   1. Mutates state: machine = await open().
5. Returns `done.did`.

<details>
<summary>Details & Provenance (`assistant.ts:L23-L32`, status: explained)</summary>

- Raw return type: `Promise<"accepted" | "refused">`
- Source span: `examples/assistant/test/drivers/assistant.ts:23-32` (offsets `1234..1703`, hash `2040a4e44981`)

</details>

### `driver` (exported value)

- **Author intent (comment):** `by` is one of the spec's senders: the check sends no other (vibestack's conformance.ts, `transition`).
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `driver` to `{ reset: async () => { rmSync(file, { force: true }); machine = await open(); }, di…`.

<details>
<summary>Details & Provenance (`assistant.ts:L35-L48`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/assistant/test/drivers/assistant.ts:35-48` (offsets `1812..2399`, hash `47b683e0c08f`)

</details>

### `options` (exported value)

- **Author intent (jsdoc):** One assistant, so one key; a write to disk per event keeps the walks few.
- **Contract (declared/inferred):** Returns `Options`

**Execution sequence:**
1. Sets `options` to `{ keys: ["assistant"], walks: 50 }`.

<details>
<summary>Details & Provenance (`assistant.ts:L51`, status: explained)</summary>

- Raw return type: `Options`
- Source span: `examples/assistant/test/drivers/assistant.ts:51-51` (offsets `2482..2549`, hash `0d8d139ef0c5`)

</details>
