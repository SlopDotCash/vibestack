# project.ts

*Source: [packages/vibestack/src/design/project.ts](../../../../../packages/vibestack/src/design/project.ts) · TypeScript · rev `57455cdace09`*

## Overview

```mermaid
flowchart LR
    loadTokens["loadTokens"]
    read["read"]
    buildTokenProject["buildTokenProject"]
    writeTextIfChanged["writeTextIfChanged"]
    checkTokenProject["checkTokenProject"]
    loadTokens --> read
    buildTokenProject --> read
    buildTokenProject --> writeTextIfChanged
    checkTokenProject --> read
    checkTokenProject --> loadTokens
```

## Behavior

### `read(file)`

*Takes `file` (text).*

Reads file `file`.

*Source: [project.ts:7](../../../../../packages/vibestack/src/design/project.ts#L7)*

### `writeTextIfChanged(file, text)`

Writes `text` unless the file already holds it, and says whether it wrote.

*Takes `file` (text) and `text` (text); returns yes/no flag.*

Returns false if `existsSync(file)` and `read(file)` is the text, calls `writeWhole(file, text)`, and returns true.

*Source: [project.ts:10–14](../../../../../packages/vibestack/src/design/project.ts#L10-L14)*

### `loadTokens(directory)`

*Takes `directory` (text); returns `Tokens`.*

Delegates to `parseTokens(JSON.parse(read(join(directory, "tokens.json"))))`.

*Source: [project.ts:16–18](../../../../../packages/vibestack/src/design/project.ts#L16-L18)*

### `buildTokenProject(directory, tokens?)`

Brings the generated CSS and design.md up to date with the tokens, and returns the files it rewrote.

*Takes `directory` (text) and optional `tokens` (`Tokens`); returns list of text.*

- Builds a temporary path alongside the destination.
- Creates directory `generated`.
- Builds a temporary path alongside the destination.
- Sets the outputs to `[ [join(generated, "tokens.css"), tokensCss(tokens)], [join(generated, "theme.css")…`.
- If `existsSync(design)`, appends `[design, syncDoc(read(design), tokens)]` to the outputs.
- Transforms each item of `outputs.filter(([file, text]) => writeTextIfChanged(file, text))`.

*Source: [project.ts:21–31](../../../../../packages/vibestack/src/design/project.ts#L21-L31)*

### `checkTokenProject(directory)`

*Takes `directory` (text); returns list of text.*

Delegates to `check(loadTokens(directory), read(join(directory, "design.md")))`.

*Source: [project.ts:33–35](../../../../../packages/vibestack/src/design/project.ts#L33-L35)*
