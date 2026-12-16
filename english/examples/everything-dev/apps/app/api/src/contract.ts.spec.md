# Module Specification: `contract.ts`

- **Source:** `examples/everything-dev/apps/app/api/src/contract.ts` (TypeScript, rev `f76ec9ecfae8`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `counterProcedures` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `counterProcedures`: Calls `bindEveryEndpoints({ [counter.getEndpoint.procedure]: oc.output(StandardSchemas.State),…`.

<details>
<summary>Details & Provenance (`contract.ts:L7-L12`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/apps/app/api/src/contract.ts:7-12` (offsets `321..726`, hash `34d930e9eb1b`)

</details>

### `counterContract` (exported value)

- **Contract (declared/inferred):** Returns `{ readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }`

**Execution sequence:**
1. Sets `counterContract` to `{ counter: { get: counterProcedures[counter.getEndpoint.procedure], increment: coun…`.

<details>
<summary>Details & Provenance (`contract.ts:L14-L21`, status: explained)</summary>

- Raw return type: `{ readonly counter: { readonly get: any; readonly increment: any; readonly decrement: any; readonly reset: any; }; }`
- Source span: `examples/everything-dev/apps/app/api/src/contract.ts:14-21` (offsets `728..1054`, hash `5c8c25daa3bf`)

</details>

### `openApiSchemas` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `openApiSchemas` to `StandardJsonSchemas`.

<details>
<summary>Details & Provenance (`contract.ts:L24`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/everything-dev/apps/app/api/src/contract.ts:24-24` (offsets `1098..1148`, hash `d27ab4d2f9eb`)

</details>
