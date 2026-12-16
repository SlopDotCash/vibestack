# Module Specification: `Skeleton.tsx`

- **Source:** `template/packages/ui/src/components/Skeleton.tsx` (TypeScript, rev `fb402949e6b7`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `SkeletonProps` | Omit<ComponentProps<"div">, "children"> | `Skeleton.tsx:L4` |

## Behaviors

### `Skeleton` (exported function)

- **Author intent (jsdoc):** A placeholder in the shape of content still loading; size it with `className`.
- **Inputs:** `{ className, ...props }: SkeletonProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div aria-hidden className={cn("h-4 w-full animate-pulse rounded-md bg-muted motion-reduc…`.

<details>
<summary>Details & Provenance (`Skeleton.tsx:L7-L9`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Skeleton.tsx:7-9` (offsets `237..447`, hash `12ed6570e90d`)

</details>
