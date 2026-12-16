# Kinds.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx) · TypeScript · rev `c7f37575d71a`*

## Data Shapes & Contracts

### `KindsProps` *(Data Shape)* · [Kinds.tsx:3–14](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L3-L14)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **label** | text | required |
| **flag** | yes/no flag | optional |
| **count** | number | optional |
| **tone** | "info", "warn", or "bad" | optional |
| **onPick** | function returning nothing | optional |
| **icon** | `ReactNode` | optional |
| **box** | `{ width: number }` | optional |
| **items** | list of text | optional |
| **anything** | any value | optional |

## Behavior

### `Kinds(label, flag, count?, tone?, onPick, icon, items?)`

One prop of every kind.

*Accepts props `label`, `flag`, optional `count`, optional `tone`, `onPick`, `icon`, and optional `items`.*

Renders a layout.

*Source: [Kinds.tsx:17–24](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L17-L24)*

### `helper`

*Returns `1`.*

Sets the helper to 1.

*Source: [Kinds.tsx:26](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L26)*

### `notAComponent()`

*Returns number.*

Returns 1.

*Source: [Kinds.tsx:27–29](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L27-L29)*
