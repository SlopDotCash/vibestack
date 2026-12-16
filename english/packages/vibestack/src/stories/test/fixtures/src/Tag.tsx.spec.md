# Module Specification: `Tag.tsx`

- **Source:** `packages/vibestack/src/stories/test/fixtures/src/Tag.tsx` (TypeScript, rev `75ffbfbcb5a9`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `TagProps` | ComponentProps<"span"> & VariantProps<typeof tagVariants> | `Tag.tsx:L9` |

## Behaviors

### `tagVariants` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `tagVariants`: Calls `cva("tag", { variants: { size: { sm: "s", md: "m", lg: "l" }, tone: { quiet: "q", loud:…`.

<details>
<summary>Details & Provenance (`Tag.tsx:L4-L7`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Tag.tsx:4-7` (offsets `113..285`, hash `300f5807fba4`)

</details>

### `Tag` (exported function)

- **Inputs:** `{ translate, size, tone, classN…: TagProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns `<span translate={translate} className={tagVariants({ size, tone, className })} {...props}…`.

<details>
<summary>Details & Provenance (`Tag.tsx:L11-L13`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/stories/test/fixtures/src/Tag.tsx:11-13` (offsets `370..554`, hash `fe7e5e9e8abf`)

</details>
