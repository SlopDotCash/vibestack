# Module Specification: `vite.config.ts`

- **Source:** `examples/fullstack/vite.config.ts` (TypeScript, rev `60bfe51a5464`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `declaredApi` (value)

- **Contract (declared/inferred):** Returns `{ [k: string]: any; }`

**Execution sequence:**
1. Stores as `declaredApi`: Calls `Object.fromEntries(instances.Endpoint.map(({ path }) => [`^${RegExp.escape(path)}(?:\\?…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L9`, status: explained)</summary>

- Raw return type: `{ [k: string]: any; }`
- Source span: `examples/fullstack/vite.config.ts:9-9` (offsets `321..446`, hash `f2ace59cf335`)

</details>
