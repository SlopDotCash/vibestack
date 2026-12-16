# Module Specification: `cn.ts`

- **Source:** `examples/fullstack/src/web/lib/cn.ts` (TypeScript, rev `e4f514c3ffc4`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Behaviors

### `cn` (exported function)

- **Author intent (jsdoc):** Joins class names; a later Tailwind utility replaces an earlier one it conflicts with.
- **Inputs:** `inputs: ClassValue[]`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `twMerge(clsx(inputs))`.

<details>
<summary>Details & Provenance (`cn.ts:L5`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/lib/cn.ts:5-5` (offsets `183..252`, hash `1419f5308646`)

</details>

### `focusRing` (exported value)

- **Author intent (jsdoc):** The ring every control shows under keyboard focus.
- **Contract (declared/inferred):** Returns `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`

**Execution sequence:**
1. Sets `focusRing` to `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`.

<details>
<summary>Details & Provenance (`cn.ts:L8`, status: explained)</summary>

- Raw return type: `"outline-none focus-visible:ring-2 focus-visible:ring-ring"`
- Source span: `examples/fullstack/src/web/lib/cn.ts:8-8` (offsets `312..397`, hash `91be077b2121`)

</details>
