# excluded.ts

*Source: [packages/create-vibestack/src/excluded.ts](../../../../packages/create-vibestack/src/excluded.ts) · TypeScript · rev `08e0c8da719c`*

## Behavior

### `excludedEntry(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns `EXCLUDED_ENTRIES.has(name) || name.startsWith(".coverage.") || name.endsWith(".egg-info")…`.

*Source: [excluded.ts:31–38](../../../../packages/create-vibestack/src/excluded.ts#L31-L38)*
