# excluded.ts

*Source: [packages/create-vibestack/src/excluded.ts](../../../../packages/create-vibestack/src/excluded.ts) · TypeScript · rev `08e0c8da719c`*

## Behavior

### `excludedEntry(name)`

*Takes `name` (`string`); returns `boolean`.*

Returns whether the excluded entries (`EXCLUDED_ENTRIES`) already contains the name or the name starts with ".coverage." or `name.endsWith(".egg-info")…`.

*Source: [excluded.ts:31–38](../../../../packages/create-vibestack/src/excluded.ts#L31-L38)*
