# pack-page.ts

*Source: [packages/studio/pack-page.ts](../../../packages/studio/pack-page.ts) · TypeScript · rev `03d3ce66b2f4`*

## Behavior

### `manifest(page)`

*Takes `page` (`string`); returns `string`.*

Returns page + ".files.json.

*Source: [pack-page.ts:5](../../../packages/studio/pack-page.ts#L5)*

### `publicFiles(root)`

*Takes `root` (`string`); returns `string[]`.*

Delegates to `fs.readdirSync(root).flatMap((name) => { const file = path.join(root, name); return fs.…`.

*Source: [pack-page.ts:7–12](../../../packages/studio/pack-page.ts#L7-L12)*

### `recordPageFiles(page, bundle, publicDir)`

*Takes `page` (`string`), `bundle` (`string[]`), and `publicDir` (`string`).*

Sets the copied to `publicFiles(publicDir)` when the public directory exists and `fs.existsSync(publicDir)`, otherwise an empty list, calls `[...new Set([...bundle, ...copied])].sort()`, and calls `writeWhole(manifest(page), JSON.stringify(files))`.

*Source: [pack-page.ts:14–18](../../../packages/studio/pack-page.ts#L14-L18)*

### `verifyPageFiles(page)`

*Takes `page` (`string`); returns `string[]`.*

- Calls `JSON.parse(fs.readFileSync(manifest(page), "utf8"))`.
- Sets the relative file to `(file: unknown): file is string => typeof file === "string" && !path.win32.parse(fi…`.
- Throws an error if `!Array.isArray(files)` or `!files.every(relativeFile)` or `!files.includes("index.html")`.
- Sets the root to `fs.realpathSync(page) + path.sep`.
- Walks through each file in the files:
  - Calls `fs.realpathSync(path.join(page, file))`.
  - Throws an error if the source does not start with root.
- Returns the files.

*Source: [pack-page.ts:20–33](../../../packages/studio/pack-page.ts#L20-L33)*

### `(IfStatement)()`

Reads `if (import.meta.main) { verifyPageFiles(path.join(import.meta.dirname, "dist/page")); }`.

*Source: [pack-page.ts:35–37](../../../packages/studio/pack-page.ts#L35-L37)*
