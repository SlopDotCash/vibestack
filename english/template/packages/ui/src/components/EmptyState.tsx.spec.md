# Module Specification: `EmptyState.tsx`

- **Source:** `template/packages/ui/src/components/EmptyState.tsx` (TypeScript, rev `4e25d02bfff2`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `EmptyStateProps` | Omit<ComponentProps<"div">, "title"> & { /** What is missing, in a few words. */ title: string; /** A picture of what i… | `EmptyState.tsx:L4-L11` |

## Behaviors

### `EmptyState` (exported function)

- **Author intent (jsdoc):** Stands where a list or view has nothing to show yet.
- **Inputs:** `{ title, icon, className, child…: EmptyStateProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<div className={cn("flex flex-col items-center gap-4 p-8 text-center", className)} {...pr…`.

<details>
<summary>Details & Provenance (`EmptyState.tsx:L14-L22`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/EmptyState.tsx:14-22` (offsets `485..884`, hash `5af150199863`)

</details>
