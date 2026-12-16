# project.ts

*Source: [packages/vibestack/src/design/project.ts](../../../../../packages/vibestack/src/design/project.ts) · TypeScript · rev `57455cdace09`*

## Behavior

### `read(file)`

*Takes `file` (`string`).*

Returns the result of `readFileSync(file, "utf8")`.

*Source: [project.ts:7](../../../../../packages/vibestack/src/design/project.ts#L7)*

### `writeTextIfChanged(file, text)`

Writes `text` unless the file already holds it, and says whether it wrote.

*Takes `file` (`string`) and `text` (`string`); returns `boolean`.*

Returns `false` if `existsSync(file)` and `read(file)` is `text`, calls `writeWhole(file, text)`, and returns `true`.

*Source: [project.ts:10–14](../../../../../packages/vibestack/src/design/project.ts#L10-L14)*

### `loadTokens(directory)`

*Takes `directory` (`string`); returns `Tokens`.*

Returns the result of `parseTokens(JSON.parse(read(join(directory, "tokens.json"))))`.

*Source: [project.ts:16–18](../../../../../packages/vibestack/src/design/project.ts#L16-L18)*

### `buildTokenProject(directory, tokens?)`

Brings the generated CSS and design.md up to date with the tokens, and returns the files it rewrote.

*Takes `directory` (`string`) and optional `tokens` (`Tokens`); returns `string[]`.*

- Builds path from `directory` / `"generated"` (as `generated`).
- Calls `mkdirSync(generated, { recursive: true })`.
- Builds path from `directory` / `"design.md"` (as `design`).
- Sets `outputs` to `[ [join(generated, "tokens.css"), tokensCss(tokens)], [join(generated, "theme.css")…`.
- If `existsSync(design)`, appends `[design, syncDoc(read(design), tokens)]` to `outputs`.
- Returns the result of `outputs.filter(([file, text]) => writeTextIfChanged(file, text)).map(([file]) => file)`.

*Source: [project.ts:21–31](../../../../../packages/vibestack/src/design/project.ts#L21-L31)*

### `checkTokenProject(directory)`

*Takes `directory` (`string`); returns `string[]`.*

Returns the result of `check(loadTokens(directory), read(join(directory, "design.md")))`.

*Source: [project.ts:33–35](../../../../../packages/vibestack/src/design/project.ts#L33-L35)*
