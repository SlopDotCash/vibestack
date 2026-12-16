# Module Specification: `markdown.ts`

- **Source:** `apps/site/src/docs/markdown.ts` (TypeScript, rev `4fa76b9de594`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `Target` | readonly `href: string`, readonly `external: boolean` | `markdown.ts:L5-L8` |
| export interface | `Resolve` | readonly `link: (href: string) => Target`, readonly `image: (src: string) => { readonly src: string; readonly width?: number; reado…` | `markdown.ts:L10-L13` |

## Behaviors

### `slugOf` (exported function)

- **Inputs:** `text: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `text .toLowerCase() .replace(/[^\p{L}\p{N}\s_-]/gu, "") .trim() .replace(/\s/g, "-")`.

<details>
<summary>Details & Provenance (`markdown.ts:L15-L21`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/markdown.ts:15-21` (offsets `372..531`, hash `a7c43b296115`)

</details>

### `plainText` (exported function)

- **Inputs:** `inlines: readonly Inline[]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `inlines .map((inline) => { switch (inline.kind) { case "text": case "code": return inli…`.

<details>
<summary>Details & Provenance (`markdown.ts:L23-L42`, status: explained)</summary>

- Raw return type: `string`
- Source span: `apps/site/src/docs/markdown.ts:23-42` (offsets `533..992`, hash `fc98d2b1e4d6`)

</details>
