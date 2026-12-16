# Module Specification: `client.ts`

- **Source:** `examples/fullstack/test/drivers/client.ts` (TypeScript, rev `a6e108f5f548`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `fresh` (function)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Returns result of: Calls `ManagedRuntime.make(browser("http://localhost", "ann"))`.

<details>
<summary>Details & Provenance (`client.ts:L8`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/fullstack/test/drivers/client.ts:8-8` (offsets `464..540`, hash `bc0735448b18`)

</details>

### `tab` (value)

- **Contract (declared/inferred):** Returns `ManagedRuntime.ManagedRuntime<unknown, unknown>`

**Execution sequence:**
1. Stores as `tab`: Calls `fresh()`.

<details>
<summary>Details & Provenance (`client.ts:L9`, status: explained)</summary>

- Raw return type: `ManagedRuntime.ManagedRuntime<unknown, unknown>`
- Source span: `examples/fullstack/test/drivers/client.ts:9-9` (offsets `541..559`, hash `8c8ca93fd974`)

</details>

### `driver` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `driver` to `{ reset: async () => { await tab.dispose(); tab = fresh(); }, // `dispatch` says fa…`.

<details>
<summary>Details & Provenance (`client.ts:L11-L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/test/drivers/client.ts:11-20` (offsets `561..1005`, hash `83bce00552e6`)

</details>

### `options` (exported value)

- **Author intent (jsdoc):** One tab, so one key.
- **Contract (declared/inferred):** Returns `Options`

**Execution sequence:**
1. Sets `options` to `{ keys: ["tab"] }`.

<details>
<summary>Details & Provenance (`client.ts:L23`, status: explained)</summary>

- Raw return type: `Options`
- Source span: `examples/fullstack/test/drivers/client.ts:23-23` (offsets `1035..1085`, hash `c72a972e47d5`)

</details>
