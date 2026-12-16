# Module Specification: `profile.ts`

- **Source:** `packages/vibestack/src/testing/profile.ts` (TypeScript, rev `26ca2773f919`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `TestProfile` | "normal" \| "nightly" — *Intent: Fixed exploration profiles shared by Vitest and the spec command. `explore` is the seconds Bombadil runs on a page, Chrome's start included.* | `profile.ts:L2` |

## Behaviors

### `profiles` (exported value)

- **Contract (declared/inferred):** Returns `Readonly<{ normal: Readonly<{ runs: 1000; seed: 1; explore: 60; }>; nightly: Readonly<{ runs: 20000; seed: 2; explore: 300; }>; }>`

**Execution sequence:**
1. Stores as `profiles`: Calls `Object.freeze({ normal: Object.freeze({ runs: 1_000, seed: 1, explore: 60 }), nightly: …`.

<details>
<summary>Details & Provenance (`profile.ts:L4-L7`, status: explained)</summary>

- Raw return type: `Readonly<{ normal: Readonly<{ runs: 1000; seed: 1; explore: 60; }>; nightly: Readonly<{ runs: 20000; seed: 2; explore: 300; }>; }>`
- Source span: `packages/vibestack/src/testing/profile.ts:4-7` (offsets `197..371`, hash `908c7dfcede3`)

</details>

### `profile` (exported function)

- **Inputs:** `name: TestProfile`
- **Contract (declared/inferred):** Returns `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`

**Execution sequence:**
1. Returns `profiles[name]`.

<details>
<summary>Details & Provenance (`profile.ts:L9`, status: explained)</summary>

- Raw return type: `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`
- Source span: `packages/vibestack/src/testing/profile.ts:9-9` (offsets `373..445`, hash `f1f1ae0ef32e`)

</details>
