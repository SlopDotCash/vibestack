# Module Specification: `Dialog.tsx`

- **Source:** `template/packages/ui/src/components/Dialog.tsx` (TypeScript, rev `0bc8002e1a5f`)
- **Coverage:** 8 explained · 0 partial · 0 opaque (8 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `DialogProps` | ComponentProps<typeof DialogPrimitive.Root> | `Dialog.tsx:L5` |
| export type | `DialogContentProps` | ComponentProps<typeof DialogPrimitive.Content> & { /** The accessible name of the close button. */ closeLabel?: string;… | `Dialog.tsx:L6-L9` |
| export type | `DialogTitleProps` | ComponentProps<typeof DialogPrimitive.Title> | `Dialog.tsx:L10` |

## Behaviors

### `Dialog` (exported function)

- **Author intent (jsdoc):** A modal task: holds a `DialogTrigger` and a `DialogContent`.
- **Inputs:** `props: DialogProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<DialogPrimitive.Root {...props} />`.

<details>
<summary>Details & Provenance (`Dialog.tsx:L13-L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Dialog.tsx:13-15` (offsets `528..620`, hash `1e94c861c65a`)

</details>

### `DialogTrigger` (exported value)

- **Author intent (jsdoc):** Opens the dialog; pass `asChild` to use a `Button`.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `DialogTrigger` to `DialogPrimitive.Trigger`.

<details>
<summary>Details & Provenance (`Dialog.tsx:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Dialog.tsx:18-18` (offsets `681..734`, hash `060e3434eefc`)

</details>

### `DialogClose` (exported value)

- **Author intent (jsdoc):** Closes the dialog; pass `asChild` to use a `Button`.
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `DialogClose` to `DialogPrimitive.Close`.

<details>
<summary>Details & Provenance (`Dialog.tsx:L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Dialog.tsx:21-21` (offsets `796..845`, hash `c58ff63f2d1a`)

</details>

### `DialogContent` (exported function)

- **Author intent (jsdoc):** The panel over a dimmed page. Needs a `DialogTitle`; Escape and the close button dismiss it.
- **Inputs:** `{ closeLabel = "Close", classNa…: DialogContentProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<DialogPrimitive.Portal> <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foregr…`.

<details>
<summary>Details & Provenance (`Dialog.tsx:L24-L42`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Dialog.tsx:24-42` (offsets `947..2094`, hash `38eb7d7b72d7`)

</details>

### `DialogTitle` (exported function)

- **Author intent (jsdoc):** The dialog's heading and accessible name.
- **Inputs:** `{ className, ...props }: DialogTitleProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<DialogPrimitive.Title className={cn("pr-10 text-base leading-none font-semibold", classN…`.

<details>
<summary>Details & Provenance (`Dialog.tsx:L45-L47`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Dialog.tsx:45-47` (offsets `2145..2338`, hash `30086632e64e`)

</details>
