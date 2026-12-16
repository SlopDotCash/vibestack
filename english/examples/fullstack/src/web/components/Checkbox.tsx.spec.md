# Module Specification: `Checkbox.tsx`

- **Source:** `examples/fullstack/src/web/components/Checkbox.tsx` (TypeScript, rev `db1c969a8b76`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `CheckboxProps` | Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> | `Checkbox.tsx:L5` |

## Behaviors

### `Checkbox` (exported function)

- **Author intent (jsdoc):** A yes-or-no choice. Name it with `aria-label`.
- **Inputs:** `{ className, ...props }: CheckboxProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<CheckboxPrimitive.Root className={cn(focusRing, "relative inline-flex size-5 shrink-0 it…`.

<details>
<summary>Details & Provenance (`Checkbox.tsx:L8-L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/Checkbox.tsx:8-21` (offsets `303..1103`, hash `f8fa29e03169`)

</details>
