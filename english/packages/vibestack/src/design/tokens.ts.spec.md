# tokens.ts

*Source: [packages/vibestack/src/design/tokens.ts](../../../../../packages/vibestack/src/design/tokens.ts) · TypeScript · rev `358cddc2ff16`*

## Overview

```mermaid
flowchart LR
    tokenKinds["tokenKinds"]
    tokenPath["tokenPath"]
    tokenGroups["tokenGroups"]
    required["required"]
    colorNames["colorNames"]
    parseTokens["parseTokens"]
    leaves["leaves"]
    isRecord["isRecord"]
    luminance["luminance"]
    linear["linear"]
    contrast["contrast"]
    boundaryPairs["boundaryPairs"]
    ColorName["ColorName"]
    contrastIssues["contrastIssues"]
    applyChanges["applyChanges"]
    tokenKinds --> tokenPath
    tokenGroups --> tokenPath
    required --> colorNames
    parseTokens --> leaves
    parseTokens --> isRecord
    parseTokens --> tokenGroups
    luminance --> linear
    contrast --> luminance
    boundaryPairs --> ColorName
    contrastIssues --> boundaryPairs
    applyChanges --> isRecord
    applyChanges --> parseTokens
    applyChanges --> contrastIssues
```

## Data Shapes & Contracts

### `Tokens` *(Data Shape)* · [tokens.ts:12–48](../../../../../packages/vibestack/src/design/tokens.ts#L12-L48)

Beside the required colors, `color.light` may name a project palette (`lilac`, `glass` …); `color.dark` may give any of them a dark value, and one it does not give keeps its light value.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **color** | `{ light: Record<ColorName, string> & Named; dark: Record<ColorName, str…` | required |
| **radius** | text | required |
| **font** | `{ sans: string; mono: string } & Named` | required |
| **shadow** | `Named` | required |
| **dropShadow** | `Named` | required |
| **motion** | `{ duration: Named; ease: Named }` | required |
| **breakpoint** | `Named` | required |
| **rounded** | `Named` | required |
| **gradient** | `Named` | required |
| **text** | map from text to text or `TextSize` | required |
| **weight** | `Named` | required |
| **leading** | `Named` | required |
| **tracking** | `Named` | required |
| **z** | `Named` | required |
| **focus** | `{ width?: string; offset?: string }` | optional |
| **safe** | `{ top?: string; bottom?: string; left?: string; right?: string }` | optional |
| **blur** | `Named` | required |
| **keyframes** | `Named` | required |
| **animate** | `Named` | required |

### `TextSize` *(Data Shape)* · [tokens.ts:50](../../../../../packages/vibestack/src/design/tokens.ts#L50)

A font size with the line height and letter spacing that go with it, as Tailwind's `--text-<name>--line-height`.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **size** | text | required |
| **leading** | text | optional |
| **tracking** | text | optional |

### `TokenChange` *(Data Shape)* · [tokens.ts:52](../../../../../packages/vibestack/src/design/tokens.ts#L52)

The only way a proposed change enters: a token's dotted path, its new value and why.

| Field | Type | Notes |
| :--- | :--- | :--- |
| **path** | text | required |
| **value** | text | required |
| **reason** | text | required |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ColorName`** | type | `(typeof colorNames)[number]` | [tokens.ts:6](../../../../../packages/vibestack/src/design/tokens.ts#L6) |
| **`Named`** | type | map from text to text | [tokens.ts:7](../../../../../packages/vibestack/src/design/tokens.ts#L7) |

## Behavior

### `colorNames`

*Returns `["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "m…`.*

Sets the color names to `[ "background", "foreground", "card", "card-foreground", "popover", "popover-foregr…`.

*Source: [tokens.ts:1–5](../../../../../packages/vibestack/src/design/tokens.ts#L1-L5)*

### `tokenPath(pattern)`

*Takes `pattern` (text); returns `RegExp`.*

Returns `new RegExp(`^${pattern.replaceAll(".", "\\.").replace("*", "[a-z][a-z0-9-]*").replace("#"…`.

*Source: [tokens.ts:70](../../../../../packages/vibestack/src/design/tokens.ts#L70)*

### `tokenKinds`

*Returns list of `{ path: RegExp; kind: [RegExp, string]; }`.*

Transforms each item of the kinds.

*Source: [tokens.ts:71](../../../../../packages/vibestack/src/design/tokens.ts#L71)*

### `kindOf(path)`

*Takes `path` (text); returns optional `[RegExp, string]`.*

Returns `tokenKinds.find((entry) => entry.path.test(path))?.kind`.

*Source: [tokens.ts:72](../../../../../packages/vibestack/src/design/tokens.ts#L72)*

### `tokenGroups`

*Returns list of `RegExp`.*

Transforms each item of `[...new Set(kinds.flatMap(([pattern]) => pattern.split(".").slice(0, -1).map((_, at, parts) => parts.slice(0, at + 1).join("."))))]`.

*Source: [tokens.ts:73](../../../../../packages/vibestack/src/design/tokens.ts#L73)*

### `required`

*Returns list of text.*

Calls `["light", "dark"].flatMap((theme) => colorNames.map((name) => `color.${theme}.${name}`)…`.

*Source: [tokens.ts:74](../../../../../packages/vibestack/src/design/tokens.ts#L74)*

### `palette`

Tailwind v4's default palette (tailwindcss 4.3 theme.css): the colors of `bg-red-500` and the like.

*Returns `"slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe"`.*

Sets the palette to slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan….

*Source: [tokens.ts:77](../../../../../packages/vibestack/src/design/tokens.ts#L77)*

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [tokens.ts:96](../../../../../packages/vibestack/src/design/tokens.ts#L96)*

### `leaves(value, path?)`

*Takes `value` and optional `path` (text); returns list of `[string, unknown]`.*

Returns `isRecord(value) ? Object.entries(value).flatMap(([key, each]) => leaves(each, path ? `${p…`.

*Source: [tokens.ts:97–98](../../../../../packages/vibestack/src/design/tokens.ts#L97-L98)*

### `parseTokens(input)`

`input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem.

*Takes `input`; returns `Tokens`.*

- Calls `leaves(input)`.
- Helper **`holes(value, path)`** — Returns `!isRecord(value) ? [] : Object.keys(value).length ? Object.entries(value).flatMap(([key, …`.
- Helper **`group(path)`** — Calls `path.split(".").reduce<unknown>((at, key) => isRecord(at) ? at[key] : undefined, input)`, then returns `isRecord(value) ? value : {}`.
- Helper **`names(path)`** — Lists the keys of `group(path)`.
- Calls `found.concat(holes(input, "").filter(([path]) => path && !(tokenGroups.some((pattern) =…`.
- Throws an error if `problems.length`.
- Calls `structuredClone(input)`.
- Returns an object containing `shadow`, `dropShadow`, and `motion`.

*Source: [tokens.ts:101–129](../../../../../packages/vibestack/src/design/tokens.ts#L101-L129)*

### `linear(color)`

*Takes `color` (text); returns `[number, number, number]`.*

- Transforms each item of `color.slice(6, -1).split(" ")`.
- Sets `a` to `C * Math.cos((H * Math.PI) / 180)`.
- Sets `b` to `C * Math.sin((H * Math.PI) / 180)`.
- Sets `l` to `(L + 0.3963377774 * a + 0.2158037573 * b) ** 3`.
- Sets `m` to `(L - 0.1055613458 * a - 0.0638541728 * b) ** 3`.
- Sets `s` to `(L - 0.0894841775 * a - 1.291485548 * b) ** 3`.
- Transforms each item of `[
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]`.

*Source: [tokens.ts:131–142](../../../../../packages/vibestack/src/design/tokens.ts#L131-L142)*

### `luminance(color)`

*Takes `color` (text); returns number.*

Calls `linear(color)`, then returns `0.2126 * r + 0.7152 * g + 0.0722 * b`.

*Source: [tokens.ts:143–146](../../../../../packages/vibestack/src/design/tokens.ts#L143-L146)*

### `contrast(one, other)`

WCAG 2 contrast ratio of two oklch colors.

*Takes `one` (text) and `other` (text); returns number.*

Sorts `[luminance(one), luminance(other)]`, then returns `(light + 0.05) / (dark + 0.05)`.

*Source: [tokens.ts:148–151](../../../../../packages/vibestack/src/design/tokens.ts#L148-L151)*

### `boundaryPairs`

WCAG 1.4.11: the edge of a control and the focus ring, on what they sit on.

*Returns `["ok" | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground" | "primary" | "primary-foreground" | "secondary" | "secondary-foreground" | "mu…`.*

Calls `(["input", "ring"] as const).flatMap((name): [ColorName, ColorName][] => [[name, "backg…`.

*Source: [tokens.ts:161](../../../../../packages/vibestack/src/design/tokens.ts#L161)*

### `contrastIssues(tokens)`

Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary.

*Takes `tokens` (`Tokens`); returns list of text.*

Delegates to `(["light", "dark"] as const).flatMap((theme) => ([[contrastPairs, 4.5], [boundaryPairs,…`.

*Source: [tokens.ts:164–170](../../../../../packages/vibestack/src/design/tokens.ts#L164-L170)*

### `applyChanges(tokens, input)`

Validates changes (shape, existing path, value, AA contrast); returns the new tokens and a before/after diff, or throws.

*Takes `tokens` (`Tokens`) and `input`; returns `{ tokens: Tokens; diff: string; }`.*

- Throws an error ("changes: expected an array of { path, value, reason }") if the input is not an array.
- Calls `structuredClone(tokens)`.
- Sets the current to `new Map(leaves(tokens))`.
- Transforms each item of the input.
- Calls `parseTokens(next)` (`input` as tokens: every leaf a known path holding a valid value, nothing missing. Throws with every problem.).
- Calls `contrastIssues(result)` (Every pair below WCAG AA, in both themes: 4.5:1 for text, 3:1 for a boundary.).
- Throws an error if `issues.length`.
- Returns `{ tokens: result, diff: diff.join("\n") }`.

*Source: [tokens.ts:173–191](../../../../../packages/vibestack/src/design/tokens.ts#L173-L191)*
