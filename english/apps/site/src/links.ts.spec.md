# Module Specification: `links.ts`

- **Source:** `apps/site/src/links.ts` (TypeScript, rev `3cb6183dc073`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ThemeChoice` | "light" \| "dark" | `links.ts:L7` |

## Behaviors

### `GITHUB_URL` (exported value)

- **Contract (declared/inferred):** Returns `"https://github.com/lalalune/vibestack"`

**Execution sequence:**
1. Sets `GITHUB_URL` to `"https://github.com/lalalune/vibestack"`.

<details>
<summary>Details & Provenance (`links.ts:L1`, status: explained)</summary>

- Raw return type: `"https://github.com/lalalune/vibestack"`
- Source span: `apps/site/src/links.ts:1-1` (offsets `0..66`, hash `5b36dc18dcc3`)

</details>

### `SKILL_URL` (exported value)

- **Contract (declared/inferred):** Returns `"https://vibestack.fun/SKILL.md"`

**Execution sequence:**
1. Sets `SKILL_URL` to `"https://vibestack.fun/SKILL.md"`.

<details>
<summary>Details & Provenance (`links.ts:L2`, status: explained)</summary>

- Raw return type: `"https://vibestack.fun/SKILL.md"`
- Source span: `apps/site/src/links.ts:2-2` (offsets `67..125`, hash `42d0ae46efb0`)

</details>

### `SHAW_URL` (exported value)

- **Contract (declared/inferred):** Returns `"https://x.com/shawmakesmagic"`

**Execution sequence:**
1. Sets `SHAW_URL` to `"https://x.com/shawmakesmagic"`.

<details>
<summary>Details & Provenance (`links.ts:L3`, status: explained)</summary>

- Raw return type: `"https://x.com/shawmakesmagic"`
- Source span: `apps/site/src/links.ts:3-3` (offsets `126..181`, hash `e375feb62da9`)

</details>

### `EXPLAINER_ID` (exported value)

- **Contract (declared/inferred):** Returns `"explainer"`

**Execution sequence:**
1. Sets `EXPLAINER_ID` to `"explainer"`.

<details>
<summary>Details & Provenance (`links.ts:L4`, status: explained)</summary>

- Raw return type: `"explainer"`
- Source span: `apps/site/src/links.ts:4-4` (offsets `182..222`, hash `d1595888f50d`)

</details>

### `EXPLAINER_URL` (exported value)

- **Contract (declared/inferred):** Returns `"https://vibestack.fun/#explainer"`

**Execution sequence:**
1. Sets `EXPLAINER_URL` to ``https://vibestack.fun/#${EXPLAINER_ID}``.

<details>
<summary>Details & Provenance (`links.ts:L5`, status: explained)</summary>

- Raw return type: `"https://vibestack.fun/#explainer"`
- Source span: `apps/site/src/links.ts:5-5` (offsets `223..293`, hash `a848f59d0074`)

</details>

### `repositoryFileUrl` (exported function)

- **Inputs:** `path: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${GITHUB_URL}/blob/HEAD/${path}``.

<details>
<summary>Details & Provenance (`links.ts:L9`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/links.ts:9-9` (offsets `340..433`, hash `f445be408af3`)

</details>
