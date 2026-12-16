# eslint.ts

*Source: [packages/vibestack/src/design/eslint.ts](../../../../../packages/vibestack/src/design/eslint.ts) · TypeScript · rev `b57351ed4231`*

## Data Shapes & Contracts

### `DesignNode` *(Data Shape)* · [eslint.ts:14](../../../../../packages/vibestack/src/design/eslint.ts#L14)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **type** | text | required |
| **parent** | `DesignNode` | optional |
| **name** | `{ name?: string }` | optional |
| **key** | `{ name?: string; value?: unknown }` | optional |

### `DesignContext` *(Data Shape)* · [eslint.ts:19–22](../../../../../packages/vibestack/src/design/eslint.ts#L19-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **sourceCode** | `{ getAllComments(): { value: string; loc?: object \| null }[] }` | required |
| **report** | nothing | required |

## Behavior

### `attribute(node)`

*Takes `node` (optional `DesignNode`); returns optional text.*

Returns whether the node exists and the node's type is `"JSXAttribute" ? node.name?.name : attribute(node.parent)`.

*Source: [eslint.ts:15](../../../../../packages/vibestack/src/design/eslint.ts#L15)*

### `scales`

Tailwind's own values of each scale a project may declare; once it declares one, only its own names are allowed there.

| Key | Value |
| :--- | :--- |
| `text` | { utility: "text", what: "font size", builtIn: ["xs", "sm", "base",… |
| `weight` | { utility: "font", what: "font weight", builtIn: ["thin", "extralig… |
| `leading` | { utility: "leading", what: "line height", builtIn: ["none", "tight… |
| `tracking` | { utility: "-?tracking", what: "letter spacing", builtIn: ["tighter… |
| `z` | { utility: "-?z", what: "z-index", builtIn: ["\\d+"] } |

*Source: [eslint.ts:66–72](../../../../../packages/vibestack/src/design/eslint.ts#L66-L72)*

### `designSystem(tailwind, tokens, entryPoint)`

Flat-config entries that hold `.ts`/`.tsx` to the tokens. The caller passes the eslint-plugin-better-tailwindcss module, the parsed tokens.json and the Tailwind entry (generated/theme.css), and configures its own parser.

*Accepts props `tailwind` (`Plugin`), `tokens` (`Tokens`), and `entryPoint` (text); returns `({ files: string[]; ignores: string[]; plugins: { "better-tailwindcss": Plugin; "design-system"?: undefined; }; settings: { "better-tailwindcss": { entryPoint: string; }; }; rules…`.*

- Helper **`names(group, prefix)`** — Joins `Object.keys(group).map((name) => prefix + name)` with ", ".
- Helper **`besides(tokens)`** — Joins `sizes.filter((size) => !tokens.includes(size))` with "|".
- Sets the colors to ``Use a color token: ${names(tokens.color.light)}.``.
- Sets the radii to `[...derived, ...Object.keys(tokens.rounded)]`.
- Sets the radius to ``Use a radius token: ${radii.map((size) => `rounded-${size}`).join(", ")}.``.
- Calls `Object.entries(scales).flatMap(([group, { utility, what, builtIn }]) => { const own = O…`.
- Sets the shadow to ``Use a shadow token: ${names(tokens.shadow, "shadow-")}.``.
- Calls `besides(radii)`.
- Calls `besides(Object.keys(tokens.shadow))`.
- Sets the restrict to `[ { pattern: `${variants}[a-z-]+-(?:(?:${palette})-\\d{2,3}|white|black)${opacity}`…`.
- Returns `[{ files: ["**/*.tsx", "**/cn.ts"], ignores: ["**/test/**", "**/deploy/**", "**/*.config.…`.

*Source: [eslint.ts:78–123](../../../../../packages/vibestack/src/design/eslint.ts#L78-L123)*
