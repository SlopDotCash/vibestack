# Module Specification: `eslint.ts`

- **Source:** `packages/vibestack/src/design/eslint.ts` (TypeScript, rev `b57351ed4231`)
- **Coverage:** 18 explained · 0 partial · 0 opaque (18 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `DesignNode` | `type: string`, `parent?: DesignNode`, `name?: { name?: string }`, `key?: { name?: string; value?: unknown }` | `eslint.ts:L14` |
| export interface | `DesignContext` | `sourceCode: { getAllComments(): { value: string; loc?: object \| null }[] }`, `report: void` | `eslint.ts:L19-L22` |

## Behaviors

### `attribute` (function)

- **Inputs:** `node: DesignNode | undefined`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns `node && (node.type === "JSXAttribute" ? node.name?.name : attribute(node.parent))`.

<details>
<summary>Details & Provenance (`eslint.ts:L15`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/design/eslint.ts:15-15` (offsets `2420..2573`, hash `28f0b5488480`)

</details>

### `designSystem` (exported function)

- **Author intent (jsdoc):** Flat-config entries that hold `.ts`/`.tsx` to the tokens. The caller passes the eslint-plugin-better-tailwindcss module, the parsed tokens.json and the Tailwind entry (generated/theme.css), and configures its own parser.
- **Inputs:** `{ tailwind, tokens, entryPoint }: { tailwind: Plugin; tokens: Tokens; entryPoint:…`
- **Contract (declared/inferred):** Returns `({ files: string[]; ignores: string[]; plugins: { "better-tailwindcss": Plugin; "design-system"?: undefined; }; settings: { "better-tailwindcss": { entryPoint: string; }; }; rules…`

**Execution sequence:**
1. Sets `names` to `(group: object, prefix = "") => Object.keys(group).map((name) => prefix + name).joi…`.
2. Sets `besides` to `(tokens: string[]) => sizes.filter((size) => !tokens.includes(size)).join("|")`.
3. Sets `colors` to ``Use a color token: ${names(tokens.color.light)}.``.
4. Sets `radii` to `[...derived, ...Object.keys(tokens.rounded)]`.
5. Sets `radius` to ``Use a radius token: ${radii.map((size) => `rounded-${size}`).join(", ")}.``.
6. Stores as `declared`: Calls `Object.entries(scales).flatMap(([group, { utility, what, builtIn }]) => { const own = O…`.
7. Sets `shadow` to ``Use a shadow token: ${names(tokens.shadow, "shadow-")}.``.
8. Stores as `extraRadii`: Calls `besides(radii)`.
9. Stores as `extraShadows`: Calls `besides(Object.keys(tokens.shadow))`.
10. Sets `restrict` to `[ { pattern: `${variants}[a-z-]+-(?:(?:${palette})-\\d{2,3}|white|black)${opacity}`…`.
11. Returns `[{ files: ["**/*.tsx", "**/cn.ts"], ignores: ["**/test/**", "**/deploy/**", "**/*.config.…`.

<details>
<summary>Details & Provenance (`eslint.ts:L78-L123`, status: explained)</summary>

- Raw return type: `({ files: string[]; ignores: string[]; plugins: { "better-tailwindcss": Plugin; "design-system"?: undefined; }; settings: { "better-tailwindcss": { entryPoint: string; }; }; rules…`
- Source span: `packages/vibestack/src/design/eslint.ts:78-123` (offsets `5881..9323`, hash `8f9033c57937`)

</details>
