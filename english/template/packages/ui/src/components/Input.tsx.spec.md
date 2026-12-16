# Module Specification: `Input.tsx`

- **Source:** `template/packages/ui/src/components/Input.tsx` (TypeScript, rev `81d6f6d2125f`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `InputProps` | Omit<ComponentProps<"input">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */ in… | `Input.tsx:L4-L7` |

## Behaviors

### `Input` (exported function)

- **Author intent (jsdoc):** A single-line text field. Name it with a `Label` or `aria-label`.
- **Inputs:** `{ invalid = false, className, .…: InputProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<input aria-invalid={invalid || undefined} className={cn( focusRing, "h-9 w-full rounded-…`.

<details>
<summary>Details & Provenance (`Input.tsx:L10-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Input.tsx:10-22` (offsets `334..828`, hash `d87eae425791`)

</details>
