# generate.ts

*Source: [packages/vibestack/src/design/generate.ts](../../../../../packages/vibestack/src/design/generate.ts) · TypeScript · rev `9e1c96df77b9`*

## Behavior

### `block(selector, lines, indent?)`

*Takes `selector` (`string`), `lines` (`string[]`), and optional `indent` (`string`); returns `string`.*

Returns ``${indent}${selector} {\n${lines.map((line) => `${indent} ${line}\n`).join("")}${indent}}…`.

*Source: [generate.ts:3–4](../../../../../packages/vibestack/src/design/generate.ts#L3-L4)*

### `vars(prefix, values)`

*Takes `prefix` (`string`) and `values` (`Record<string, string>`); returns `string[]`.*

Returns the result of `Object.entries(values).map(([name, value]) => `--${prefix}${name}: ${value};`)`.

*Source: [generate.ts:5](../../../../../packages/vibestack/src/design/generate.ts#L5)*

### `names(tokens)`

Every color the light theme names, in its order; a color the dark theme leaves out keeps its light value.

*Takes `tokens` (`Tokens`); returns `string[]`.*

Returns the result of `Object.keys(tokens.color.light)`.

*Source: [generate.ts:7](../../../../../packages/vibestack/src/design/generate.ts#L7)*

### `scheme(tokens, theme)`

*Takes `tokens` (`Tokens`) and `theme` (`"light" | "dark"`); returns `string[]`.*

Returns `[`color-scheme: ${theme};`, ...names(tokens).filter((name) => name in tokens.color[theme]…`.

*Source: [generate.ts:8–9](../../../../../packages/vibestack/src/design/generate.ts#L8-L9)*

### `sizes(tokens)`

A font size, and the line height and letter spacing Tailwind sets with it where the size gives them.

*Takes `tokens` (`Tokens`); returns `string[]`.*

Returns the result of `Object.entries(tokens.text).flatMap(([name, value]) => typeof value === "string" ? [`--…`.

*Source: [generate.ts:11–15](../../../../../packages/vibestack/src/design/generate.ts#L11-L15)*

### `focus(tokens)`

*Takes `tokens` (`Tokens`); returns `{ width: string; offset: string; }`.*

Returns `{ width: "2px", offset: "2px", ...tokens.focus }`.

*Source: [generate.ts:16](../../../../../packages/vibestack/src/design/generate.ts#L16)*

### `safe(tokens)`

*Takes `tokens` (`Tokens`); returns `{ top: string; bottom: string; left: string; right: string; }`.*

Returns `{ top: "max(env(safe-area-inset-top, 0px), var(--native-inset-top, 0px))", bottom: "max(e…`.

*Source: [generate.ts:17–23](../../../../../packages/vibestack/src/design/generate.ts#L17-L23)*

### `fixed(tokens, duration)`

*Takes `tokens` (`Tokens`) and `duration` (`string`); returns `string[]`.*

Returns `[ ...vars("font-", tokens.font), ...vars("shadow-", tokens.shadow), ...vars(duration, tok…`.

*Source: [generate.ts:24–27](../../../../../packages/vibestack/src/design/generate.ts#L24-L27)*

### `tokensCss(tokens)`

Plain custom properties, usable without Tailwind.

*Takes `tokens` (`Tokens`); returns `string`.*

Returns `block(":root", [...scheme(tokens, "light"), `--radius: ${tokens.radius};`, ...fixed(token…`.

*Source: [generate.ts:30–34](../../../../../packages/vibestack/src/design/generate.ts#L30-L34)*

### `themeCss(tokens)`

The Tailwind v4 entry: utilities named after the tokens.

*Takes `tokens` (`Tokens`); returns `string`.*

Returns ``@import "tailwindcss";\n@import "./tokens.css";\n` + // As tokens.css chooses the dark v…`.

*Source: [generate.ts:37–59](../../../../../packages/vibestack/src/design/generate.ts#L37-L59)*

### `cell(value)`

*Takes `value` (`string`); returns `string`.*

Returns the result of `value.replace(/\r?\n|\r/g, " ").replaceAll("|", "\\|")`.

*Source: [generate.ts:62](../../../../../packages/vibestack/src/design/generate.ts#L62)*

### `table(head, rows)`

*Takes `head` (`string[]`) and `rows` (`string[][]`); returns `string`.*

Returns the result of `[head, head.map(() => "---"), ...rows].map((row) => `| ${row.map(cell).join(" | ")} |`)…`.

*Source: [generate.ts:63–64](../../../../../packages/vibestack/src/design/generate.ts#L63-L64)*

### `syncDoc(doc, tokens)`

`design.md` with its token table regenerated; prose outside the markers is kept.

*Takes `doc` (`string`) and `tokens` (`Tokens`); returns `string`.*

- Sets `[from, to]` to `[doc.indexOf(start), doc.indexOf(end)]`.
- Throws `Error` (``design.md needs ${start} and ${end}``) if `from` is below `0` or `to` is below `from`.
- Sets `{ color, motion, ...rest }` to `tokens`.
- Calls `leaves({ ...rest, ...motion }).map(([path, value]) => [`\`${path}\``, String(value)])` (as `flat`).
- Sets `tables` to `[ table(["Color", "Light", "Dark"], Object.keys(color.light).map((name) => [`\`${na…`.
- Returns ``${doc.slice(0, from)}${start}\n${tables.join("\n\n")}\n${doc.slice(to)}``.

*Source: [generate.ts:67–77](../../../../../packages/vibestack/src/design/generate.ts#L67-L77)*

### `check(tokens, doc)`

What `check` reports beyond the token shapes: contrast below AA and a stale design.md.

*Takes `tokens` (`Tokens`) and `doc` (`string`); returns `string[]`.*

Returns `[ ...contrastIssues(tokens), ...(syncDoc(doc, tokens) === doc ? [] : ["design.md: the tok…`.

*Source: [generate.ts:80–83](../../../../../packages/vibestack/src/design/generate.ts#L80-L83)*
