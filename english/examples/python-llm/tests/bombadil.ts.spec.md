# Module Specification: `bombadil.ts`

- **Source:** `examples/python-llm/tests/bombadil.ts` (TypeScript, rev `3298bca936e1`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `controlsRespectModelPhase` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `controlsRespectModelPhase`: Calls `extract(({ document }) => { const badge = document.querySelector<HTMLElement>("#model-p…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L10-L25`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/python-llm/tests/bombadil.ts:10-25` (offsets `482..1546`, hash `5271a26b7af2`)

</details>

### `controlsAlwaysRespectPhase` (exported value)

- **Author intent (jsdoc):** Checkpoint save and chat send stay disabled until the model is Ready (and prompt is non-blank).
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `controlsAlwaysRespectPhase`: Calls `always(() => controlsRespectModelPhase.current)`.

<details>
<summary>Details & Provenance (`bombadil.ts:L28`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/python-llm/tests/bombadil.ts:28-28` (offsets `1651..1741`, hash `9e2600dbb1f9`)

</details>
