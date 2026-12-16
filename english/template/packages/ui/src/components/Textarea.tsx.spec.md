# Module Specification: `Textarea.tsx`

- **Source:** `template/packages/ui/src/components/Textarea.tsx` (TypeScript, rev `920b14865bea`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `TextareaProps` | Omit<ComponentProps<"textarea">, "children"> & { /** Marks the value as refused, visibly and through `aria-invalid`. */… | `Textarea.tsx:L4-L7` |

## Behaviors

### `Textarea` (exported function)

- **Author intent (jsdoc):** A text field of several lines that grows with what it holds. Name it with a `Label` or `aria-label`.
- **Inputs:** `{ invalid = false, className, .…: TextareaProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<textarea aria-invalid={invalid || undefined} className={cn( focusRing, "field-sizing-con…`.

<details>
<summary>Details & Provenance (`Textarea.tsx:L10-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Textarea.tsx:10-22` (offsets `375..917`, hash `c053dd7029e3`)

</details>
