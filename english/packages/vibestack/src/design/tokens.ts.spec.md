# tokens.ts

*Source: [packages/vibestack/src/design/tokens.ts](../../../../../packages/vibestack/src/design/tokens.ts) · TypeScript · rev `358cddc2ff16`*

## Types & Contracts

- **`ColorName`** *(type)* — (typeof colorNames)[number] · [tokens.ts:6](../../../../../packages/vibestack/src/design/tokens.ts#L6)
- **`Named`** *(type)* — Record<string, string> · [tokens.ts:7](../../../../../packages/vibestack/src/design/tokens.ts#L7)
- **`Tokens`** *(interface)* — Beside the required colors, `color.light` may name a project palette (`lilac`, `glass` …); `color.dark` may give any of them a dark value, and one it does not give keeps its light value. (`color: { light: Record<ColorName, string> & Named; dark: Record<ColorName, str…`, `radius: string`, `font: { sans: string; mono: string } & Named`, `shadow: Named`, `dropShadow: Named`, `motion: { duration: Named; ease: Named }`, `breakpoint: Named`, `rounded: Named`, `gradient: Named`, `text: Record<string, string | TextSize>`, `weight: Named`, `leading: Named`, `tracking: Named`, `z: Named`, `focus?: { width?: string; offset?: string }`, `safe?: { top?: string; bottom?: string; left?: string; right?: string }`, `blur: Named`, `keyframes: Named`, `animate: Named`) · [tokens.ts:12–48](../../../../../packages/vibestack/src/design/tokens.ts#L12-L48)
- **`TextSize`** *(interface)* — A font size with the line height and letter spacing that go with it, as Tailwind's `--text-<name>--line-height`. (`size: string`, `leading?: string`, `tracking?: string`) · [tokens.ts:50](../../../../../packages/vibestack/src/design/tokens.ts#L50)
- **`TokenChange`** *(interface)* — The only way a proposed change enters: a token's dotted path, its new value and why. (`path: string`, `value: string`, `reason: string`) · [tokens.ts:52](../../../../../packages/vibestack/src/design/tokens.ts#L52)

## Behavior

### `colorNames`

*Returns `readonly ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "m…`.*

Sets `colorNames` to `[ "background", "foreground", "card", "card-foreground", "popover", "popover-foregr…`.

*Source: [tokens.ts:1–5](../../../../../packages/vibestack/src/design/tokens.ts#L1-L5)*

### `tokenPath(pattern)`

*Takes `pattern` (`string`); returns `RegExp`.*

Returns `new RegExp(`^${pattern.replaceAll(".", "\\.").replace("*", "[a-z][a-z0-9-]*").replace("#"…`.

*Source: [tokens.ts:70](../../../../../packages/vibestack/src/design/tokens.ts#L70)*

### `tokenKinds`

*Returns `{ path: RegExp; kind: [RegExp, string]; }[]`.*

Calls `kinds.map(([pattern, kind]) => ({ path: tokenPath(pattern), kind }))` (as `tokenKinds`).

*Source: [tokens.ts:71](../../../../../packages/vibestack/src/design/tokens.ts#L71)*

### `kindOf(path)`

*Takes `path` (`string`); returns `[RegExp, string] | undefined`.*

Returns `tokenKinds.find((entry) => entry.path.test(path))?.kind`.

*Source: [tokens.ts:72](../../../../../packages/vibestack/src/design/tokens.ts#L72)*

### `tokenGroups`

*Returns `RegExp[]`.*

Calls `[...new Set(kinds.flatMap(([pattern]) => pattern.split(".").slice(0, -1).map((_, at, pa…` (as `tokenGroups`).

*Source: [tokens.ts:73](../../../../../packages/vibestack/src/design/tokens.ts#L73)*

### `required`

*Returns `string[]`.*

Calls `["light", "dark"].flatMap((theme) => colorNames.map((name) => `color.${theme}.${name}`)…` (as `required`).

*Source: [tokens.ts:74](../../../../../packages/vibestack/src/design/tokens.ts#L74)*

### `palette`

Tailwind v4's default palette (tailwindcss 4.3 theme.css): the colors of `bg-red-500` and the like.

*Returns `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe"`.*

Sets `palette` to `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan…`.

*Source: [tokens.ts:77](../../../../../packages/vibestack/src/design/tokens.ts#L77)*

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [tokens.ts:96](../../../../../packages/vibestack/src/design/tokens.ts#L96)*

### `leaves(value, path?)`

*Takes `value` and optional `path` (`string`); returns `[string, unknown][]`.*

Returns `isRecord(value) ? Object.entries(value).flatMap(([key, each]) => leaves(each, path ? `${p…`.

*Source: [tokens.ts:97–98](../../../../../packages/vibestack/src/design/tokens.ts#L97-L98)*

### `parseTokens(input)`

`input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem.

*Takes `input`; returns `Tokens`.*

- Calls `leaves(input)` (as `found`).
- Sets `holes` to `[]` when `(value: unknown, path: string): [string, unknown][] => !isRecord(value)`, otherwise `Obje…`.
- Sets `group` to `(path: string) => { const value = path.split(".").reduce<unknown>((at, key) => isRe…`.
- Sets `names` to `(path: string) => Object.keys(group(path))`.
- Calls `found.concat(holes(input, "").filter(([path]) => path && !(tokenGroups.some((pattern) =…` (as `problems`).
- Throws `Error` (`problems.join("\n")`) if `problems.length`.
- Calls `structuredClone(input)` (as `given`).
- Returns `{ ...given, shadow: given.shadow ?? {}, dropShadow: given.dropShadow ?? {}, motion: { dur…`.

*Source: [tokens.ts:101–129](../../../../../packages/vibestack/src/design/tokens.ts#L101-L129)*

### `linear(color)`

*Takes `color` (`string`); returns `[number, number, number]`.*

- Calls `color.slice(6, -1).split(" ").map(Number)` (as `[L, C, H]`).
- Sets `a` to `C * Math.cos((H * Math.PI) / 180)`.
- Sets `b` to `C * Math.sin((H * Math.PI) / 180)`.
- Sets `l` to `(L + 0.3963377774 * a + 0.2158037573 * b) ** 3`.
- Sets `m` to `(L - 0.1055613458 * a - 0.0638541728 * b) ** 3`.
- Sets `s` to `(L - 0.0894841775 * a - 1.291485548 * b) ** 3`.
- Returns the result of `[ 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574…`.

*Source: [tokens.ts:131–142](../../../../../packages/vibestack/src/design/tokens.ts#L131-L142)*

### `luminance(color)`

*Takes `color` (`string`); returns `number`.*

Calls `linear(color)` (as `[r, g, b]`), then returns `0.2126 * r + 0.7152 * g + 0.0722 * b`.

*Source: [tokens.ts:143–146](../../../../../packages/vibestack/src/design/tokens.ts#L143-L146)*

### `contrast(one, other)`

WCAG 2 contrast ratio of two oklch colors.

*Takes `one` (`string`) and `other` (`string`); returns `number`.*

Calls `[luminance(one), luminance(other)].sort((x, y) => x - y)` (as `[dark, light]`), then returns `(light + 0.05) / (dark + 0.05)`.

*Source: [tokens.ts:148–151](../../../../../packages/vibestack/src/design/tokens.ts#L148-L151)*

### `boundaryPairs`

WCAG 1.4.11: the edge of a control and the focus ring, on what they sit on.

*Returns `["ok" | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground" | "primary" | "primary-foreground" | "secondary" | "secondary-foreground" | "mu…`.*

Calls `(["input", "ring"] as const).flatMap((name): [ColorName, ColorName][] => [[name, "backg…` (as `boundaryPairs`).

*Source: [tokens.ts:161](../../../../../packages/vibestack/src/design/tokens.ts#L161)*

### `contrastIssues(tokens)`

Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary.

*Takes `tokens` (`Tokens`); returns `string[]`.*

Returns the result of `(["light", "dark"] as const).flatMap((theme) => ([[contrastPairs, 4.5], [boundaryPairs,…`.

*Source: [tokens.ts:164–170](../../../../../packages/vibestack/src/design/tokens.ts#L164-L170)*

### `applyChanges(tokens, input)`

Validates changes (shape, existing path, value, AA contrast); returns the new tokens and a before/after diff, or throws.

*Takes `tokens` (`Tokens`) and `input`; returns `{ tokens: Tokens; diff: string; }`.*

- Throws `Error` if `!Array.isArray(input)`.
- Calls `structuredClone(tokens)` (as `next`).
- Sets `current` to `new Map(leaves(tokens))`.
- Calls `input.map((change: unknown, index) => { const fields = isRecord(change) ? Object.keys(c…` (as `diff`).
- Calls `parseTokens(next)` — `input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem. (as `result`).
- Calls `contrastIssues(result)` — Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary. (as `issues`).
- Throws `Error` (`issues.join("\n")`) if `issues.length`.
- Returns `{ tokens: result, diff: diff.join("\n") }`.

*Source: [tokens.ts:173–191](../../../../../packages/vibestack/src/design/tokens.ts#L173-L191)*
