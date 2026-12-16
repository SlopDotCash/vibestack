# markdown.ts

*Source: [apps/site/src/docs/markdown.ts](../../../../../apps/site/src/docs/markdown.ts) · TypeScript · rev `4fa76b9de594`*

## Types & Contracts

- **`Target`** *(interface)* — readonly `href: string`, readonly `external: boolean` · [markdown.ts:5–8](../../../../../apps/site/src/docs/markdown.ts#L5-L8)
- **`Resolve`** *(interface)* — readonly `link: (href: string) => Target`, readonly `image: (src: string) => { readonly src: string; readonly width?: number; reado…` · [markdown.ts:10–13](../../../../../apps/site/src/docs/markdown.ts#L10-L13)

## Behavior

### `slugOf(text)`

*Takes `text` (`string`); returns `string`.*

Returns the result of `text .toLowerCase() .replace(/[^\p{L}\p{N}\s_-]/gu, "") .trim() .replace(/\s/g, "-")`.

*Source: [markdown.ts:15–21](../../../../../apps/site/src/docs/markdown.ts#L15-L21)*

### `plainText(inlines)`

*Takes `inlines` (`readonly Inline[]`); returns `string`.*

Returns the result of `inlines .map((inline) => { switch (inline.kind) { case "text": case "code": return inli…`.

*Source: [markdown.ts:23–42](../../../../../apps/site/src/docs/markdown.ts#L23-L42)*
