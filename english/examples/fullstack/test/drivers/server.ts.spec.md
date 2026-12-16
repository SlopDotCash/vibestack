# Module Specification: `server.ts`

- **Source:** `examples/fullstack/test/drivers/server.ts` (TypeScript, rev `f5e7b98ee291`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Behaviors

### `directory` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `directory`: Calls `mkdtempSync(join(tmpdir(), "server-"))`.

<details>
<summary>Details & Provenance (`server.ts:L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/test/drivers/server.ts:12-12` (offsets `650..707`, hash `358a9e5622e5`)

</details>

### `file` (function)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Builds path from `directory` / ``${runs}.json``.

<details>
<summary>Details & Provenance (`server.ts:L14`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/test/drivers/server.ts:14-14` (offsets `722..773`, hash `e86a7d746f42`)

</details>

### `start` (function)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `ManagedRuntime.make(Layer.provideMerge(served(file()), NodeServices.layer))`.

<details>
<summary>Details & Provenance (`server.ts:L15`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/fullstack/test/drivers/server.ts:15-15` (offsets `774..870`, hash `c4bcddbd310f`)

</details>

### `app` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `app`: Calls `start()`.

<details>
<summary>Details & Provenance (`server.ts:L16`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/fullstack/test/drivers/server.ts:16-16` (offsets `871..889`, hash `d65f9e4f9460`)

</details>

### `driver` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `driver` to `{ reset: async () => { await app.dispose(); runs++; app = start(); }, dispatch: (_k…`.

<details>
<summary>Details & Provenance (`server.ts:L18-L31`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/test/drivers/server.ts:18-31` (offsets `891..1336`, hash `44eabc5cbe30`)

</details>

### `options` (exported value)

- **Author intent (jsdoc):** One server, so one key; a write to disk per request keeps the walks few.
- **Contract (declared/inferred):** Returns `Options`

**Execution sequence:**
1. Sets `options` to `{ keys: ["server"], walks: 20, steps: 12 }`.

<details>
<summary>Details & Provenance (`server.ts:L34`, status: explained)</summary>

- Raw return type: `Options`
- Source span: `examples/fullstack/test/drivers/server.ts:34-34` (offsets `1418..1493`, hash `69580930bf68`)

</details>
