# Module Specification: `bombadil.ts`

- **Source:** `examples/rust-game/test/bombadil.ts` (TypeScript, rev `f5682934c5e6`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `hudSnapshot` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `hudSnapshot`: Calls `extract(({ document }) => { const phaseEl = document.querySelector<HTMLElement>('[data-…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L8-L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/rust-game/test/bombadil.ts:8-21` (offsets `391..1199`, hash `39256cb6bb47`)

</details>

### `hpWithinBounds` (exported value)

- **Author intent (jsdoc):** Displayed HP is always an integer in 0..=10.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `hpWithinBounds`: Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (Number.isInteger(s.h…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L24-L27`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/rust-game/test/bombadil.ts:24-27` (offsets `1253..1409`, hash `9cd776ee148c`)

</details>

### `scoreNeverNegative` (exported value)

- **Author intent (jsdoc):** Displayed score is never negative or NaN.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `scoreNeverNegative`: Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (Number.isSafeInteger…`.

<details>
<summary>Details & Provenance (`bombadil.ts:L30-L33`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/rust-game/test/bombadil.ts:30-33` (offsets `1460..1616`, hash `9aa0f12d393b`)

</details>

### `controlsDisabledOnTerminal` (exported value)

- **Author intent (jsdoc):** Movement controls are disabled once a run reaches Won or Lost.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `controlsDisabledOnTerminal`: Calls `always(() => { const s = hudSnapshot.current; return !s.loaded || (s.bound && (s.phase …`.

<details>
<summary>Details & Provenance (`bombadil.ts:L36-L39`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/rust-game/test/bombadil.ts:36-39` (offsets `1688..1863`, hash `759268880050`)

</details>
