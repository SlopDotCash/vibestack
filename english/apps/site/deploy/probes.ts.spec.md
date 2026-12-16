# Module Specification: `probes.ts`

- **Source:** `apps/site/deploy/probes.ts` (TypeScript, rev `f15f7f1d1ee5`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `SITE_PROBES` (exported value)

- **Contract (declared/inferred):** Returns `readonly EndpointCheck[]`

**Execution sequence:**
1. Sets `SITE_PROBES` to `[ { path: "/", expectedStatus: 200, expectedHeaders: { "x-content-type-options": "n…`.

<details>
<summary>Details & Provenance (`probes.ts:L3-L20`, status: explained)</summary>

- Raw return type: `readonly EndpointCheck[]`
- Source span: `apps/site/deploy/probes.ts:3-20` (offsets `57..973`, hash `d026ef2079a0`)

</details>
