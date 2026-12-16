# Module Specification: `Input.tsx`

- **Source:** `examples/fullstack/src/web/components/Input.tsx` (TypeScript, rev `869636a85f67`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `InputProps` | Omit<ComponentProps<"input">, "children"> | `Input.tsx:L4` |

## Behaviors

### `Input` (exported function)

- **Author intent (jsdoc):** A single-line text field, underlined. Name it with `aria-label`.
- **Inputs:** `{ className, ...props }: InputProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<input className={cn(focusRing, "h-9 w-full rounded-sm border-b-2 border-input bg-transpa…`.

<details>
<summary>Details & Provenance (`Input.tsx:L7-L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/Input.tsx:7-9` (offsets `233..469`, hash `3c7295a88f87`)

</details>
