# Tag.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/src/Tag.tsx](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Tag.tsx) · TypeScript · rev `75ffbfbcb5a9`*

## Types & Contracts

- **`TagProps`** *(type)* — ComponentProps<"span"> & VariantProps<typeof tagVariants> · [Tag.tsx:9](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Tag.tsx#L9)

## Behavior

### `tagVariants`

Calls `cva("tag", { variants: { size: { sm: "s", md: "m", lg: "l" }, tone: { quiet: "q", loud:…` (as `tagVariants`).

*Source: [Tag.tsx:4–7](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Tag.tsx#L4-L7)*

### `Tag({ translate, size, tone, classN…)`

*Takes `{ translate, size, tone, classN…: TagProps`.*

Returns `<span translate={translate} className={tagVariants({ size, tone, className })} {...props}…`.

*Source: [Tag.tsx:11–13](../../../../../../../../packages/vibestack/src/stories/test/fixtures/src/Tag.tsx#L11-L13)*
