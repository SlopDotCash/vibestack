# Module Specification: `project.ts`

- **Source:** `packages/vibestack/src/design/project.ts` (TypeScript, rev `57455cdace09`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `read` (function)

- **Inputs:** `file: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Calls `readFileSync(file, "utf8")`.

<details>
<summary>Details & Provenance (`project.ts:L7`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/vibestack/src/design/project.ts:7-7` (offsets `245..302`, hash `283b2b794bf0`)

</details>

### `writeTextIfChanged` (exported function)

- **Author intent (jsdoc):** Writes `text` unless the file already holds it, and says whether it wrote.
- **Inputs:** `file: string`, `text: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `existsSync(file) && read(file) === text`:
   1. Returns `false`.
2. Calls `writeWhole(file, text)`.
3. Returns `true`.

<details>
<summary>Details & Provenance (`project.ts:L10-L14`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/vibestack/src/design/project.ts:10-14` (offsets `386..560`, hash `665e67774dcf`)

</details>

### `loadTokens` (exported function)

- **Inputs:** `directory: string`
- **Contract (declared/inferred):** Returns `Tokens`

**Execution sequence:**
1. Returns result of: Calls `parseTokens(JSON.parse(read(join(directory, "tokens.json"))))`.

<details>
<summary>Details & Provenance (`project.ts:L16-L18`, status: explained)</summary>

- Raw return type: `Tokens`
- Source span: `packages/vibestack/src/design/project.ts:16-18` (offsets `562..682`, hash `d9b7746689da`)

</details>

### `buildTokenProject` (exported function)

- **Author intent (jsdoc):** Brings the generated CSS and design.md up to date with the tokens, and returns the files it rewrote.
- **Inputs:** `directory: string`, `tokens: Tokens`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `generated`: Builds path from `directory` / `"generated"`.
2. Calls `mkdirSync(generated, { recursive: true })`.
3. Stores as `design`: Builds path from `directory` / `"design.md"`.
4. Sets `outputs` to `[ [join(generated, "tokens.css"), tokensCss(tokens)], [join(generated, "theme.css")…`.
5. **If** `existsSync(design)`:
   1. Calls `outputs.push([design, syncDoc(read(design), tokens)])`.
6. Returns result of: Calls `outputs.filter(([file, text]) => writeTextIfChanged(file, text)).map(([file]) => file)`.

<details>
<summary>Details & Provenance (`project.ts:L21-L31`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/project.ts:21-31` (offsets `792..1359`, hash `18c7858f21e7`)

</details>

### `checkTokenProject` (exported function)

- **Inputs:** `directory: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Returns result of: Calls `check(loadTokens(directory), read(join(directory, "design.md")))`.

<details>
<summary>Details & Provenance (`project.ts:L33-L35`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/vibestack/src/design/project.ts:33-35` (offsets `1361..1501`, hash `37bdf0935f51`)

</details>
