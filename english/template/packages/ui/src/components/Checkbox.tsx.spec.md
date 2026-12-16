# Module Specification: `Checkbox.tsx`

- **Source:** `template/packages/ui/src/components/Checkbox.tsx` (TypeScript, rev `d78551668bd7`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `CheckboxProps` | Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & { /** Marks the choice as refused, visibly and throug… | `Checkbox.tsx:L5-L8` |

## Behaviors

### `Checkbox` (exported function)

- **Author intent (jsdoc):** A yes-or-no choice. Name it with a `Label` or `aria-label`.
- **Inputs:** `{ invalid = false, className, .…: CheckboxProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<CheckboxPrimitive.Root aria-invalid={invalid || undefined} className={cn( focusRing, "gr…`.

<details>
<summary>Details & Provenance (`Checkbox.tsx:L11-L30`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Checkbox.tsx:11-30` (offsets `417..1634`, hash `696b48e6c79c`)

</details>
