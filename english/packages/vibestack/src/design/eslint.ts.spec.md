# eslint.ts

*Source: [packages/vibestack/src/design/eslint.ts](../../../../../packages/vibestack/src/design/eslint.ts) · TypeScript · rev `b57351ed4231`*

## Types & Contracts

- **`DesignNode`** *(interface)* — `type: string`, `parent?: DesignNode`, `name?: { name?: string }`, `key?: { name?: string; value?: unknown }` · [eslint.ts:14](../../../../../packages/vibestack/src/design/eslint.ts#L14)
- **`DesignContext`** *(interface)* — `sourceCode: { getAllComments(): { value: string; loc?: object | null }[] }`, `report: void` · [eslint.ts:19–22](../../../../../packages/vibestack/src/design/eslint.ts#L19-L22)

## Behavior

### `attribute(node)`

*Takes `node` (`DesignNode | undefined`); returns `string | undefined`.*

Returns `node && (node.type === "JSXAttribute" ? node.name?.name : attribute(node.parent))`.

*Source: [eslint.ts:15](../../../../../packages/vibestack/src/design/eslint.ts#L15)*

### `designSystem(tailwind, tokens, entryPoint)`

Flat-config entries that hold `.ts`/`.tsx` to the tokens. The caller passes the eslint-plugin-better-tailwindcss module, the parsed tokens.json and the Tailwind entry (generated/theme.css), and configures its own parser.

*Accepts props `tailwind` (`Plugin`), `tokens` (`Tokens`), and `entryPoint` (`string`); returns `({ files: string[]; ignores: string[]; plugins: { "better-tailwindcss": Plugin; "design-system"?: undefined; }; settings: { "better-tailwindcss": { entryPoint: string; }; }; rules…`.*

- Sets `names` to `(group: object, prefix = "") => Object.keys(group).map((name) => prefix + name).joi…`.
- Sets `besides` to `(tokens: string[]) => sizes.filter((size) => !tokens.includes(size)).join("|")`.
- Sets `colors` to ``Use a color token: ${names(tokens.color.light)}.``.
- Sets `radii` to `[...derived, ...Object.keys(tokens.rounded)]`.
- Sets `radius` to ``Use a radius token: ${radii.map((size) => `rounded-${size}`).join(", ")}.``.
- Calls `Object.entries(scales).flatMap(([group, { utility, what, builtIn }]) => { const own = O…` (as `declared`).
- Sets `shadow` to ``Use a shadow token: ${names(tokens.shadow, "shadow-")}.``.
- Calls `besides(radii)` (as `extraRadii`).
- Calls `besides(Object.keys(tokens.shadow))` (as `extraShadows`).
- Sets `restrict` to `[ { pattern: `${variants}[a-z-]+-(?:(?:${palette})-\\d{2,3}|white|black)${opacity}`…`.
- Returns `[{ files: ["**/*.tsx", "**/cn.ts"], ignores: ["**/test/**", "**/deploy/**", "**/*.config.…`.

*Source: [eslint.ts:78–123](../../../../../packages/vibestack/src/design/eslint.ts#L78-L123)*
