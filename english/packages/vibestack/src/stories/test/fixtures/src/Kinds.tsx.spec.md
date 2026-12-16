# Module Specification: `Kinds.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx` (TypeScript, rev `c7f37575d71a`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `KindsProps` | `label: string`, `flag?: boolean`, `count?: number`, `tone?: "info" \| "warn" \| "bad"`, `onPick?: (id: string) => void`, `icon?: ReactNode`, `box?: { width: number }`, `items?: string[]`, `anything?: unknown` | `Kinds.tsx:L3-L14` |

## Behaviors

### `Kinds` (exported function)

- **Author intent (jsdoc):** One prop of every kind.
- **Inputs:** `{ label, flag, count = 2, tone …: KindsProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<button data-tone={tone} data-flag={flag} onClick={() => onPick?.(label)}> {icon} {label}…`.

<details>
<summary>Details & Provenance (`Kinds.tsx:L17-L24`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx:17-24` (offsets `342..610`, hash `ca608e987dda`)

</details>

### `helper` (exported value)

- **Contract (declared/inferred):** Returns `1`

**Execution sequence:**
1. Sets `helper` to `1`.

<details>
<summary>Details & Provenance (`Kinds.tsx:L26`, status: explained)</summary>

- Raw return type: `1`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx:26-26` (offsets `612..636`, hash `6e5c2b1c7b7b`)

</details>

### `notAComponent` (exported function)

- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Returns `1`.

<details>
<summary>Details & Provenance (`Kinds.tsx:L27-L29`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx:27-29` (offsets `637..692`, hash `a0862b2ef003`)

</details>
