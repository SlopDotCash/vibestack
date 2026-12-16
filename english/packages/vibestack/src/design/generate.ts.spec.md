# Module Specification: `generate.ts`

- **Source:** `packages/vibestack/src/design/generate.ts` (TypeScript, rev `9e1c96df77b9`)
- **Coverage:** 14 explained · 0 partial · 1 opaque (15 declarations)

## Behaviors

### `block` (function)

- **Inputs:** `selector: string`, `lines: string[]`, `indent: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``${indent}${selector} {\n${lines.map((line) => `${indent} ${line}\n`).join("")}${indent}}…`.

<details>
<summary>Details & Provenance (`generate.ts:L3-L4`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:3-4` (offsets `67..228`, hash `0712c10392bc`)

</details>

### `vars` (function)

- **Inputs:** `prefix: string`, `values: Record<string, string>`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `Object.entries(values).map(([name, value]) => `--${prefix}${name}: ${value};`)`.

<details>
<summary>Details & Provenance (`generate.ts:L5`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:5-5` (offsets `229..372`, hash `8f93c6d3fe61`)

</details>

### `names` (function)

- **Author intent (comment):** Every color the light theme names, in its order; a color the dark theme leaves out keeps its light value.
- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `Object.keys(tokens.color.light)`.

<details>
<summary>Details & Provenance (`generate.ts:L7`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:7-7` (offsets `482..547`, hash `712eda6364d5`)

</details>

### `scheme` (function)

- **Inputs:** `tokens: Tokens`, `theme: "light" | "dark"`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[`color-scheme: ${theme};`, ...names(tokens).filter((name) => name in tokens.color[theme]…`.

<details>
<summary>Details & Provenance (`generate.ts:L8-L9`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:8-9` (offsets `548..759`, hash `a78f214f5526`)

</details>

### `sizes` (function)

- **Author intent (jsdoc):** A font size, and the line height and letter spacing Tailwind sets with it where the size gives them.
- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `Object.entries(tokens.text).flatMap(([name, value]) => typeof value === "string" ? [`--…`.

<details>
<summary>Details & Provenance (`generate.ts:L11-L15`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:11-15` (offsets `868..1246`, hash `93bf79a185f6`)

</details>

### `focus` (function)

- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `{ width: string; offset: string; }`

**Execution sequence:**
1. Returns `{ width: "2px", offset: "2px", ...tokens.focus }`.

<details>
<summary>Details & Provenance (`generate.ts:L16`, status: explained)</summary>

- Raw return type: `{ width: string; offset: string; }`
- Source span: `packages/vibestack/src/design/generate.ts:16-16` (offsets `1247..1331`, hash `757f87b4f0b8`)

</details>

### `safe` (function)

- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `{ top: string; bottom: string; left: string; right: string; }`

**Execution sequence:**
1. Returns `{ top: "max(env(safe-area-inset-top, 0px), var(--native-inset-top, 0px))", bottom: "max(e…`.

<details>
<summary>Details & Provenance (`generate.ts:L17-L23`, status: explained)</summary>

- Raw return type: `{ top: string; bottom: string; left: string; right: string; }`
- Source span: `packages/vibestack/src/design/generate.ts:17-23` (offsets `1332..1706`, hash `a2124194bd78`)

</details>

### `fixed` (function)

- **Inputs:** `tokens: Tokens`, `duration: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ ...vars("font-", tokens.font), ...vars("shadow-", tokens.shadow), ...vars(duration, tok…`.

<details>
<summary>Details & Provenance (`generate.ts:L24-L27`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:24-27` (offsets `1707..1913`, hash `b2fab445aa1e`)

</details>

### `tokensCss` (exported function)

- **Author intent (jsdoc):** Plain custom properties, usable without Tailwind.
- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns `block(":root", [...scheme(tokens, "light"), `--radius: ${tokens.radius};`, ...fixed(token…`.

<details>
<summary>Details & Provenance (`generate.ts:L30-L34`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:30-34` (offsets `1972..2392`, hash `bc7f32a4bc00`)

</details>

### `themeCss` (exported function)

- **Author intent (jsdoc):** The Tailwind v4 entry: utilities named after the tokens.
- **Inputs:** `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns ``@import "tailwindcss";\n@import "./tokens.css";\n` + // As tokens.css chooses the dark v…`.

<details>
<summary>Details & Provenance (`generate.ts:L37-L59`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:37-59` (offsets `2458..4427`, hash `2fbddb33ea0b`)

</details>

### `cell` (function)

- **Inputs:** `value: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `value.replace(/\r?\n|\r/g, " ").replaceAll("|", "\\|")`.

<details>
<summary>Details & Provenance (`generate.ts:L62`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:62-62` (offsets `4499..4585`, hash `545582343c90`)

</details>

### `table` (function)

- **Inputs:** `head: string[]`, `rows: string[][]`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[head, head.map(() => "---"), ...rows].map((row) => `| ${row.map(cell).join(" | ")} |`)…`.

<details>
<summary>Details & Provenance (`generate.ts:L63-L64`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:63-64` (offsets `4586..4738`, hash `0bdea557d7df`)

</details>

### `syncDoc` (exported function)

- **Author intent (jsdoc):** `design.md` with its token table regenerated; prose outside the markers is kept.
- **Inputs:** `doc: string`, `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Sets `[from, to]` to `[doc.indexOf(start), doc.indexOf(end)]`.
2. **If** `from < 0 || to < from`:
   1. **Throws** `new Error(`design.md needs ${start} and ${end}`)`.
3. Sets `{ color, motion, ...rest }` to `tokens`.
4. Stores as `flat`: Calls `leaves({ ...rest, ...motion }).map(([path, value]) => [`\`${path}\``, String(value)])`.
5. Sets `tables` to `[ table(["Color", "Light", "Dark"], Object.keys(color.light).map((name) => [`\`${na…`.
6. Returns ``${doc.slice(0, from)}${start}\n${tables.join("\n\n")}\n${doc.slice(to)}``.

<details>
<summary>Details & Provenance (`generate.ts:L67-L77`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/vibestack/src/design/generate.ts:67-77` (offsets `4828..5465`, hash `b12abcc7ddca`)

</details>

### `check` (exported function)

- **Author intent (jsdoc):** What `check` reports beyond the token shapes: contrast below AA and a stale design.md.
- **Inputs:** `tokens: Tokens`, `doc: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns `[ ...contrastIssues(tokens), ...(syncDoc(doc, tokens) === doc ? [] : ["design.md: the tok…`.

<details>
<summary>Details & Provenance (`generate.ts:L80-L83`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/generate.ts:80-83` (offsets `5561..5761`, hash `ea7a57e682b0`)

</details>
