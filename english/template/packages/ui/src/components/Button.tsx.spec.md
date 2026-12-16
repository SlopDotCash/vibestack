# Module Specification: `Button.tsx`

- **Source:** `template/packages/ui/src/components/Button.tsx` (TypeScript, rev `5bfa6a44053e`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `ButtonProps` | ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { /** Shows a spinner and refuses clicks while work is… | `Button.tsx:L24-L30` |

## Behaviors

### `buttonVariants` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `buttonVariants`: Calls `cva( [focusRing, "inline-flex items-center justify-center gap-2 rounded-md text-sm font…`.

<details>
<summary>Details & Provenance (`Button.tsx:L7-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Button.tsx:7-22` (offsets `283..1159`, hash `fb5255b722b9`)

</details>

### `Button` (exported function)

- **Author intent (jsdoc):** An action a person can take. Give one without text, such as an icon, an `aria-label`.
- **Inputs:** `{ variant, size, loading = fals…: ButtonProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `Comp` to `asChild ? Slot : "button"`.
2. Sets `off` to `disabled || loading`.
3. Sets `state` to `asChild ? off ? { "aria-disabled": true, tabIndex: -1, onClickCapture: (event: Mous…`.
4. Returns `<Comp aria-busy={loading || undefined} className={cn(buttonVariants({ variant, size }), c…`.

<details>
<summary>Details & Provenance (`Button.tsx:L33-L61`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Button.tsx:33-61` (offsets `1579..2844`, hash `e92f5311087b`)

</details>
