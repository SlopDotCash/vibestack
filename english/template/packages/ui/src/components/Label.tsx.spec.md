# Module Specification: `Label.tsx`

- **Source:** `template/packages/ui/src/components/Label.tsx` (TypeScript, rev `eca583f9de2f`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `LabelProps` | ComponentProps<typeof LabelPrimitive.Root> | `Label.tsx:L5` |

## Behaviors

### `Label` (exported function)

- **Author intent (jsdoc):** The name of a control: point `htmlFor` at the control's id, or wrap the control.
- **Inputs:** `{ className, ...props }: LabelProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<LabelPrimitive.Root className={cn("flex items-center gap-2 text-sm font-medium text-fore…`.

<details>
<summary>Details & Provenance (`Label.tsx:L8-L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Label.tsx:8-15` (offsets `296..567`, hash `dc2bde3dd179`)

</details>
