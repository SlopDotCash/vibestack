# markdown.ts

*Source: [apps/site/src/docs/markdown.ts](../../../../../apps/site/src/docs/markdown.ts) · TypeScript · rev `4fa76b9de594`*

## Data Shapes & Contracts

### `Target` *(Data Shape)* · [markdown.ts:5–8](../../../../../apps/site/src/docs/markdown.ts#L5-L8)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **href** | text | required, read-only |
| **external** | yes/no flag | required, read-only |

### `Resolve` *(Data Shape)* · [markdown.ts:10–13](../../../../../apps/site/src/docs/markdown.ts#L10-L13)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **link** | function returning `Target` | required, read-only |
| **image** | function returning `{ readonly src: string; readonly width?: number; reado…` | required, read-only |

## Behavior

### `slugOf(text)`

*Takes `text` (text); returns text.*

Delegates to `text .toLowerCase() .replace(/[^\p{L}\p{N}\s_-]/gu, "") .trim() .replace(/\s/g, "-")`.

*Source: [markdown.ts:15–21](../../../../../apps/site/src/docs/markdown.ts#L15-L21)*

### `plainText(inlines)`

*Takes `inlines` (list of `Inline`); returns text.*

Joins `inlines
    .map((inline) => {
      switch (inline.kind) {
        case "text":
        case "code":
          return inline.text;
        case "image":
          return inline.alt;
        case "break":
          return " ";
        case "del":
        case "em":
        case "link":
        case "strong":
          return plainText(inline.children);
      }
    })` with "".

*Source: [markdown.ts:23–42](../../../../../apps/site/src/docs/markdown.ts#L23-L42)*
