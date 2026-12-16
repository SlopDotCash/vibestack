# Module Specification: `greeting.ts`

- **Source:** `template/apps/app/src/greeting.ts` (TypeScript, rev `ae92e4d28f44`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `greeting` (exported function)

- **Author intent (jsdoc):** What the page says: an invitation until someone is greeted, then a greeting for the last name.
- **Inputs:** `g: Greeter`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **If** `g.count > 0`:
   1. Returns `"Hello, " + g.name + "!"`.
2. Returns `"Who should I greet?"`.

<details>
<summary>Details & Provenance (`greeting.ts:L6-L11`, status: explained)</summary>

- Raw return type: `string`
- Source span: `template/apps/app/src/greeting.ts:6-11` (offsets `247..438`, hash `a7286273c20d`)

</details>
