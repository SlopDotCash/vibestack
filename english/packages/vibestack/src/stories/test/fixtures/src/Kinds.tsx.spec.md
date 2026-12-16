# Kinds.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx) · TypeScript · rev `c7f37575d71a`*

## Types & Contracts

- **`KindsProps`** *(interface)* — `label: string`, `flag?: boolean`, `count?: number`, `tone?: "info" | "warn" | "bad"`, `onPick?: (id: string) => void`, `icon?: ReactNode`, `box?: { width: number }`, `items?: string[]`, `anything?: unknown` · [Kinds.tsx:3–14](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L3-L14)

## Behavior

### `Kinds({ label, flag, count = 2, tone …)`

One prop of every kind.

*Takes `{ label, flag, count = 2, tone …: KindsProps`.*

Returns `<button data-tone={tone} data-flag={flag} onClick={() => onPick?.(label)}> {icon} {label}…`.

*Source: [Kinds.tsx:17–24](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L17-L24)*

### `helper`

*Returns `1`.*

Computes `helper` as `1`.

*Source: [Kinds.tsx:26](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L26)*

### `notAComponent()`

*Returns `number`.*

Returns `1`.

*Source: [Kinds.tsx:27–29](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Kinds.tsx#L27-L29)*
