# Module Specification: `Card.tsx`

- **Source:** `template/packages/ui/src/components/Card.tsx` (TypeScript, rev `a9bbf1828afa`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `CardProps` | ComponentProps<"div"> & { /** Renders the single child element with the card's styles, for a card that is a link as a w… | `Card.tsx:L5-L8` |
| export type | `CardTitleProps` | ComponentProps<"h3"> | `Card.tsx:L9` |

## Behaviors

### `Card` (exported function)

- **Author intent (jsdoc):** A surface that groups what belongs to one thing.
- **Inputs:** `{ asChild = false, className, .…: CardProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `Comp` to `asChild ? Slot : "div"`.
2. Returns `<Comp className={cn("flex flex-col gap-4 rounded-lg border border-border bg-card p-6 text…`.

<details>
<summary>Details & Provenance (`Card.tsx:L12-L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Card.tsx:12-15` (offsets `412..682`, hash `22da7e2736a8`)

</details>

### `CardTitle` (exported function)

- **Author intent (jsdoc):** The name of what a `Card` holds.
- **Inputs:** `{ className, ...props }: CardTitleProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<h3 className={cn("text-base leading-none font-semibold", className)} {...props} />`.

<details>
<summary>Details & Provenance (`Card.tsx:L18-L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Card.tsx:18-20` (offsets `724..888`, hash `383d35aff00b`)

</details>

### `CardFooter` (exported function)

- **Author intent (jsdoc):** The actions of a `Card`, in a row at its end.
- **Inputs:** `{ className, ...props }: Omit<CardProps, "asChild">`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className={cn("flex items-center justify-end gap-2", className)} {...props} />`.

<details>
<summary>Details & Provenance (`Card.tsx:L23-L25`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Card.tsx:23-25` (offsets `943..1120`, hash `7c21073a77eb`)

</details>
