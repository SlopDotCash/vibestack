# pack-page.ts

*Source: [packages/studio/pack-page.ts](../../../packages/studio/pack-page.ts) · TypeScript · rev `03d3ce66b2f4`*

## Behavior

### `manifest(page)`

*Takes `page` (`string`); returns `string`.*

Returns `page + ".files.json"`.

*Source: [pack-page.ts:5](../../../packages/studio/pack-page.ts#L5)*

### `publicFiles(root)`

*Takes `root` (`string`); returns `string[]`.*

Returns the result of `fs.readdirSync(root).flatMap((name) => { const file = path.join(root, name); return fs.…`.

*Source: [pack-page.ts:7–12](../../../packages/studio/pack-page.ts#L7-L12)*

### `recordPageFiles(page, bundle, publicDir)`

*Takes `page` (`string`), `bundle` (`string[]`), and `publicDir` (`string`).*

Sets `copied` to `publicFiles(publicDir)` when `publicDir` and `fs.existsSync(publicDir)`, otherwise `[]`, calls `[...new Set([...bundle, ...copied])].sort()` (as `files`), and calls `writeWhole(manifest(page), JSON.stringify(files))`.

*Source: [pack-page.ts:14–18](../../../packages/studio/pack-page.ts#L14-L18)*

### `verifyPageFiles(page)`

*Takes `page` (`string`); returns `string[]`.*

- Calls `JSON.parse(fs.readFileSync(manifest(page), "utf8"))` (as `files`).
- Sets `relativeFile` to `(file: unknown): file is string => typeof file === "string" && !path.win32.parse(fi…`.
- Throws `Error` if `!Array.isArray(files)` or `!files.every(relativeFile)` or `!files.includes("index.html")`.
- Sets `root` to `fs.realpathSync(page) + path.sep`.
- **For each `file` in `files`:**
  - Calls `fs.realpathSync(path.join(page, file))` (as `source`).
  - Throws `Error` if `source` does not start with `root`.
- Returns `files`.

*Source: [pack-page.ts:20–33](../../../packages/studio/pack-page.ts#L20-L33)*

### `(IfStatement)()`

Reads `if (import.meta.main) { verifyPageFiles(path.join(import.meta.dirname, "dist/page")); }`.

*Source: [pack-page.ts:35–37](../../../packages/studio/pack-page.ts#L35-L37)*
