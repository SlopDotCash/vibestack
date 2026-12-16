# Module Specification: `Button.tsx`

- **Source:** `examples/fullstack/src/web/components/Button.tsx` (TypeScript, rev `93390b6070fa`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ButtonProps` | ComponentProps<"button"> & VariantProps<typeof buttonVariants> | `Button.tsx:L15` |

## Behaviors

### `buttonVariants` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buttonVariants`: Calls `cva([focusRing, "inline-flex size-9 shrink-0 items-center justify-center rounded-md tex…`.

<details>
<summary>Details & Provenance (`Button.tsx:L5-L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/Button.tsx:5-13` (offsets `159..579`, hash `3ce6db2a971d`)

</details>

### `Button` (exported function)

- **Author intent (jsdoc):** A square action showing one sign, named by its `aria-label`.
- **Inputs:** `{ variant, type = "button", cla…: ButtonProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />`.

<details>
<summary>Details & Provenance (`Button.tsx:L18-L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `examples/fullstack/src/web/components/Button.tsx:18-20` (offsets `740..929`, hash `41ee14d2f11f`)

</details>
