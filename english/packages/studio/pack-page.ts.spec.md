# pack-page.ts

*Source: [packages/studio/pack-page.ts](../../../packages/studio/pack-page.ts) · TypeScript · rev `03d3ce66b2f4`*

## Overview

```mermaid
flowchart LR
    recordPageFiles["recordPageFiles"]
    manifest["manifest"]
    verifyPageFiles["verifyPageFiles"]
    recordPageFiles --> manifest
    verifyPageFiles --> manifest
```

## Behavior

### `manifest(page)`

*Takes `page` (text); returns text.*

Returns page + ".files.json.

*Source: [pack-page.ts:5](../../../packages/studio/pack-page.ts#L5)*

### `publicFiles(root)`

*Takes `root` (text); returns list of text.*

Delegates to `fs.readdirSync(root).flatMap((name) => { const file = path.join(root, name); return fs.…`.

*Source: [pack-page.ts:7–12](../../../packages/studio/pack-page.ts#L7-L12)*

### `recordPageFiles(page, bundle, publicDir)`

*Takes `page` (text), `bundle` (list of text), and `publicDir` (text).*

Sets the copied to `publicFiles(publicDir)` when the public directory exists and `fs.existsSync(publicDir)`, otherwise an empty list, sorts `[...new Set([...bundle, ...copied])]`, and calls `writeWhole(manifest(page), JSON.stringify(files))`.

*Source: [pack-page.ts:14–18](../../../packages/studio/pack-page.ts#L14-L18)*

### `verifyPageFiles(page)`

*Takes `page` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["verifyPageFiles"])
    s2["Parses fs.readFileSync(manifest(page), utf8) …"]
    s1 --> s2
    s3["Set relativeFile(file)"]
    s2 --> s3
    s4{"the files is not an array or !files.every(r…?"}
    s3 --> s4
    s5["Fail: an error"]
    s4 -- "Yes" --> s5
    s6["Set root"]
    s4 --> s6
    s7["For each file in files"]
    s6 --> s7
    s8(["Return files"])
    s7 --> s8
```

- Parses `fs.readFileSync(manifest(page), "utf8")` as JSON.
- Helper **`relativeFile(file)`** — Returns whether the file is a string and `!path.win32.parse(file).root` and `!file.includes("\\")` and `file.…`.
- Throws an error if the files is not an array or `!files.every(relativeFile)` or `!files.includes("index.html")`.
- Sets the root to `fs.realpathSync(page) + path.sep`.
- Walks through each file in the files:
  - Calls `fs.realpathSync(path.join(page, file))`.
  - Throws an error if the source does not start with root.
- Returns the files.

*Source: [pack-page.ts:20–33](../../../packages/studio/pack-page.ts#L20-L33)*

### `(module top-level)`

If `import.meta.main`, calls `verifyPageFiles(path.join(import.meta.dirname, "dist/page"))`.

*Source: [pack-page.ts:35–37](../../../packages/studio/pack-page.ts#L35-L37)*
