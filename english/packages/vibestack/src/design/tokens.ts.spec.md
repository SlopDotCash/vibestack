# Module Specification: `tokens.ts`

- **Source:** `packages/vibestack/src/design/tokens.ts` (TypeScript, rev `358cddc2ff16`)
- **Coverage:** 29 explained · 0 partial · 0 opaque (29 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| type | `ColorName` | (typeof colorNames)[number] | `tokens.ts:L6` |
| type | `Named` | Record<string, string> | `tokens.ts:L7` |
| export interface | `Tokens` | `color: { light: Record<ColorName, string> & Named; dark: Record<ColorName, str…`, `radius: string`, `font: { sans: string; mono: string } & Named`, `shadow: Named`, `dropShadow: Named`, `motion: { duration: Named; ease: Named }`, `breakpoint: Named`, `rounded: Named`, `gradient: Named`, `text: Record<string, string \| TextSize>`, `weight: Named`, `leading: Named`, `tracking: Named`, `z: Named`, `focus?: { width?: string; offset?: string }`, `safe?: { top?: string; bottom?: string; left?: string; right?: string }`, `blur: Named`, `keyframes: Named`, `animate: Named` — *Intent: Beside the required colors, `color.light` may name a project palette (`lilac`, `glass` …); `color.dark` may give any of them a dark value, and one it does not give keeps its light value.* | `tokens.ts:L12-L48` |
| export interface | `TextSize` | `size: string`, `leading?: string`, `tracking?: string` — *Intent: A font size with the line height and letter spacing that go with it, as Tailwind's `--text-<name>--line-height`.* | `tokens.ts:L50` |
| interface | `TokenChange` | `path: string`, `value: string`, `reason: string` — *Intent: The only way a proposed change enters: a token's dotted path, its new value and why.* | `tokens.ts:L52` |

## Behaviors

### `colorNames` (exported value)

- **Contract (declared/inferred):** Returns `readonly ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "m…`

**Execution sequence:**
1. Sets `colorNames` to `[ "background", "foreground", "card", "card-foreground", "popover", "popover-foregr…`.

<details>
<summary>Details & Provenance (`tokens.ts:L1-L5`, status: explained)</summary>

- Raw return type: `readonly ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "m…`
- Source span: `packages/vibestack/src/design/tokens.ts:1-5` (offsets `0..352`, hash `e3d793acf1f4`)

</details>

### `tokenPath` (function)

- **Inputs:** `pattern: string`
- **Contract (declared/inferred):** Returns `RegExp`

**Execution sequence:**
1. Returns `new RegExp(`^${pattern.replaceAll(".", "\\.").replace("*", "[a-z][a-z0-9-]*").replace("#"…`.

<details>
<summary>Details & Provenance (`tokens.ts:L70`, status: explained)</summary>

- Raw return type: `RegExp`
- Source span: `packages/vibestack/src/design/tokens.ts:70-70` (offsets `4246..4401`, hash `d4cee007fbac`)

</details>

### `tokenKinds` (value)

- **Contract (declared/inferred):** Returns `{ path: RegExp; kind: [RegExp, string]; }[]`

**Execution sequence:**
1. Stores as `tokenKinds`: Calls `kinds.map(([pattern, kind]) => ({ path: tokenPath(pattern), kind }))`.

<details>
<summary>Details & Provenance (`tokens.ts:L71`, status: explained)</summary>

- Raw return type: `{ path: RegExp; kind: [RegExp, string]; }[]`
- Source span: `packages/vibestack/src/design/tokens.ts:71-71` (offsets `4402..4489`, hash `ee78b1764963`)

</details>

### `kindOf` (function)

- **Inputs:** `path: string`
- **Contract (declared/inferred):** Returns `[RegExp, string] | undefined`

**Execution sequence:**
1. Returns `tokenKinds.find((entry) => entry.path.test(path))?.kind`.

<details>
<summary>Details & Provenance (`tokens.ts:L72`, status: explained)</summary>

- Raw return type: `[RegExp, string] | undefined`
- Source span: `packages/vibestack/src/design/tokens.ts:72-72` (offsets `4490..4578`, hash `0d256cba119e`)

</details>

### `tokenGroups` (value)

- **Contract (declared/inferred):** Returns `RegExp[]`

**Execution sequence:**
1. Stores as `tokenGroups`: Calls `[...new Set(kinds.flatMap(([pattern]) => pattern.split(".").slice(0, -1).map((_, at, pa…`.

<details>
<summary>Details & Provenance (`tokens.ts:L73`, status: explained)</summary>

- Raw return type: `RegExp[]`
- Source span: `packages/vibestack/src/design/tokens.ts:73-73` (offsets `4579..4745`, hash `4d36e0e4681c`)

</details>

### `required` (value)

- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `required`: Calls `["light", "dark"].flatMap((theme) => colorNames.map((name) => `color.${theme}.${name}`)…`.

<details>
<summary>Details & Provenance (`tokens.ts:L74`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/tokens.ts:74-74` (offsets `4746..4894`, hash `6d0ebe624e91`)

</details>

### `palette` (exported value)

- **Author intent (jsdoc):** Tailwind v4's default palette (tailwindcss 4.3 theme.css): the colors of `bg-red-500` and the like.
- **Contract (declared/inferred):** Returns `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe"`

**Execution sequence:**
1. Sets `palette` to `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan…`.

<details>
<summary>Details & Provenance (`tokens.ts:L77`, status: explained)</summary>

- Raw return type: `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe"`
- Source span: `packages/vibestack/src/design/tokens.ts:77-77` (offsets `5003..5181`, hash `3e85fa68333f`)

</details>

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`tokens.ts:L96`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/design/tokens.ts:96-96` (offsets `7120..7259`, hash `12ea0207f3b2`)

</details>

### `leaves` (exported function)

- **Inputs:** `value: unknown`, `path: string`
- **Contract (declared/inferred):** Returns `[string, unknown][]`

**Execution sequence:**
1. Returns `isRecord(value) ? Object.entries(value).flatMap(([key, each]) => leaves(each, path ? `${p…`.

<details>
<summary>Details & Provenance (`tokens.ts:L97-L98`, status: explained)</summary>

- Raw return type: `[string, unknown][]`
- Source span: `packages/vibestack/src/design/tokens.ts:97-98` (offsets `7260..7463`, hash `597acfa36503`)

</details>

### `parseTokens` (exported function)

- **Author intent (jsdoc):** `input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem.
- **Inputs:** `input: unknown`
- **Contract (declared/inferred):** Returns `Tokens`

**Execution sequence:**
1. Stores as `found`: Calls `leaves(input)`.
2. Sets `holes` to `(value: unknown, path: string): [string, unknown][] => !isRecord(value) ? [] : Obje…`.
3. Sets `group` to `(path: string) => { const value = path.split(".").reduce<unknown>((at, key) => isRe…`.
4. Sets `names` to `(path: string) => Object.keys(group(path))`.
5. Stores as `problems`: Calls `found.concat(holes(input, "").filter(([path]) => path && !(tokenGroups.some((pattern) =…`.
6. **If** `problems.length`:
   1. **Throws** `new Error(problems.join("\n"))`.
7. Stores as `given`: Calls `structuredClone(input)`.
8. Returns `{ ...given, shadow: given.shadow ?? {}, dropShadow: given.dropShadow ?? {}, motion: { dur…`.

<details>
<summary>Details & Provenance (`tokens.ts:L101-L129`, status: explained)</summary>

- Raw return type: `Tokens`
- Source span: `packages/vibestack/src/design/tokens.ts:101-129` (offsets `7582..10741`, hash `d2d970e0b3f6`)

</details>

### `linear` (function)

- **Inputs:** `color: string`
- **Contract (declared/inferred):** Returns `[number, number, number]`

**Execution sequence:**
1. Stores as `[L, C, H]`: Calls `color.slice(6, -1).split(" ").map(Number)`.
2. Sets `a` to `C * Math.cos((H * Math.PI) / 180)`.
3. Sets `b` to `C * Math.sin((H * Math.PI) / 180)`.
4. Sets `l` to `(L + 0.3963377774 * a + 0.2158037573 * b) ** 3`.
5. Sets `m` to `(L - 0.1055613458 * a - 0.0638541728 * b) ** 3`.
6. Sets `s` to `(L - 0.0894841775 * a - 1.291485548 * b) ** 3`.
7. Returns result of: Calls `[ 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574…`.

<details>
<summary>Details & Provenance (`tokens.ts:L131-L142`, status: explained)</summary>

- Raw return type: `[number, number, number]`
- Source span: `packages/vibestack/src/design/tokens.ts:131-142` (offsets `10743..11407`, hash `b6ea262815b2`)

</details>

### `luminance` (function)

- **Inputs:** `color: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `[r, g, b]`: Calls `linear(color)`.
2. Returns `0.2126 * r + 0.7152 * g + 0.0722 * b`.

<details>
<summary>Details & Provenance (`tokens.ts:L143-L146`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/design/tokens.ts:143-146` (offsets `11408..11528`, hash `214847a75a14`)

</details>

### `contrast` (exported function)

- **Author intent (jsdoc):** WCAG 2 contrast ratio of two oklch colors.
- **Inputs:** `one: string`, `other: string`
- **Contract (declared/inferred):** Returns `number`

**Execution sequence:**
1. Stores as `[dark, light]`: Calls `[luminance(one), luminance(other)].sort((x, y) => x - y)`.
2. Returns `(light + 0.05) / (dark + 0.05)`.

<details>
<summary>Details & Provenance (`tokens.ts:L148-L151`, status: explained)</summary>

- Raw return type: `number`
- Source span: `packages/vibestack/src/design/tokens.ts:148-151` (offsets `11579..11779`, hash `71fd84c78c4a`)

</details>

### `boundaryPairs` (value)

- **Author intent (jsdoc):** WCAG 1.4.11: the edge of a control and the focus ring, on what they sit on.
- **Contract (declared/inferred):** Returns `["ok" | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground" | "primary" | "primary-foreground" | "secondary" | "secondary-foreground" | "mu…`

**Execution sequence:**
1. Stores as `boundaryPairs`: Calls `(["input", "ring"] as const).flatMap((name): [ColorName, ColorName][] => [[name, "backg…`.

<details>
<summary>Details & Provenance (`tokens.ts:L161`, status: explained)</summary>

- Raw return type: `["ok" | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground" | "primary" | "primary-foreground" | "secondary" | "secondary-foreground" | "mu…`
- Source span: `packages/vibestack/src/design/tokens.ts:161-161` (offsets `12572..12706`, hash `90e63eab9a9b`)

</details>

### `contrastIssues` (exported function)

- **Author intent (jsdoc):** Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary.
- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `(["light", "dark"] as const).flatMap((theme) => ([[contrastPairs, 4.5], [boundaryPairs,…`.

<details>
<summary>Details & Provenance (`tokens.ts:L164-L170`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/tokens.ts:164-170` (offsets `12793..13248`, hash `3067bc59cfb8`)

</details>

### `applyChanges` (exported function)

- **Author intent (jsdoc):** Validates changes (shape, existing path, value, AA contrast); returns the new tokens and a before/after diff, or throws.
- **Inputs:** `tokens: Tokens`, `input: unknown`
- **Contract (declared/inferred):** Returns `{ tokens: Tokens; diff: string; }`

**Execution sequence:**
1. **If** `!Array.isArray(input)`:
   1. **Throws** `new Error("changes: expected an array of { path, value, reason }")`.
2. Stores as `next`: Calls `structuredClone(tokens)`.
3. Sets `current` to `new Map(leaves(tokens))`.
4. Stores as `diff`: Calls `input.map((change: unknown, index) => { const fields = isRecord(change) ? Object.keys(c…`.
5. Stores as `result`: Calls `parseTokens(next)`. *(callee intent: `input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem.)*
6. Stores as `issues`: Calls `contrastIssues(result)`. *(callee intent: Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary.)*
7. **If** `issues.length`:
   1. **Throws** `new Error(issues.join("\n"))`.
8. Returns `{ tokens: result, diff: diff.join("\n") }`.

<details>
<summary>Details & Provenance (`tokens.ts:L173-L191`, status: explained)</summary>

- Raw return type: `{ tokens: Tokens; diff: string; }`
- Source span: `packages/vibestack/src/design/tokens.ts:173-191` (offsets `13378..14599`, hash `fd812544ea25`)

</details>
