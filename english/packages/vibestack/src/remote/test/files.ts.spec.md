# files.ts

*Source: [packages/vibestack/src/remote/test/files.ts](../../../../../../packages/vibestack/src/remote/test/files.ts) · TypeScript · rev `6f4f7cfd548b`*

## Behavior

### `writeFiles(dir, files)`

Writes `files` (relative path -> contents) under `dir`, creating directories; returns `dir`.

*Takes `dir` (`string`) and `files` (`Record<string, string>`); returns `string`.*

- Calls `fs.mkdirSync(dir, { recursive: true })`.
- For each `[file, body]` in `Object.entries(files)`:
  - Calls `fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })`.
  - Calls `fs.writeFileSync(path.join(dir, file), body)`.
- Returns the directory.

*Source: [files.ts:5–12](../../../../../../packages/vibestack/src/remote/test/files.ts#L5-L12)*
