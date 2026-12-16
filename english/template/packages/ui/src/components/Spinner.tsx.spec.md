# Module Specification: `Spinner.tsx`

- **Source:** `template/packages/ui/src/components/Spinner.tsx` (TypeScript, rev `4a0460bffe03`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `SpinnerProps` | Omit<ComponentProps<"svg">, "children"> & VariantProps<typeof spinnerVariants> & { /** What is loading, for assistive t… | `Spinner.tsx:L10-L14` |

## Behaviors

### `spinnerVariants` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `spinnerVariants`: Calls `cva("animate-spin motion-reduce:animate-none", { variants: { size: { sm: "size-4", md: …`.

<details>
<summary>Details & Provenance (`Spinner.tsx:L5-L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Spinner.tsx:5-8` (offsets `148..327`, hash `273bd8ee40c8`)

</details>

### `Spinner` (exported function)

- **Author intent (jsdoc):** A turning ring for work whose length is unknown.
- **Inputs:** `{ size, label = "Loading", clas…: SpinnerProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `hidden` to `props["aria-hidden"] === true || props["aria-hidden"] === "true"`.
2. Returns `<svg role={hidden ? undefined : "status"} aria-label={hidden ? undefined : label} viewBox…`.

<details>
<summary>Details & Provenance (`Spinner.tsx:L17-L35`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Spinner.tsx:17-35` (offsets `577..1182`, hash `40479c183f8d`)

</details>
