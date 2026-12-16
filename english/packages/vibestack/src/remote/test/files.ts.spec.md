# files.ts

*Source: [packages/vibestack/src/remote/test/files.ts](../../../../../../packages/vibestack/src/remote/test/files.ts) · TypeScript · rev `6f4f7cfd548b`*

## Behavior

### `writeFiles(dir, files)`

Writes `files` (relative path -> contents) under `dir`, creating directories; returns `dir`.

*Takes `dir` (text) and `files` (map from text to text); returns text.*

- Creates directory `dir`.
- Walks through each entry (`file` and `body`) in `Object.entries(files)`:
  - Creates directory `path.dirname(path.join(dir, file))`.
  - Writes file `path.join(dir, file)`.
- Returns the directory.

*Source: [files.ts:5–12](../../../../../../packages/vibestack/src/remote/test/files.ts#L5-L12)*
