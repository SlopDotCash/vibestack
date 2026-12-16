# path-entries.ts

*Source: [packages/vibestack/src/path-entries.ts](../../../../packages/vibestack/src/path-entries.ts) · TypeScript · rev `263520c53d11`*

## Behavior

### `absoluteEntries(value, delimiter?, isAbsolute?)`

A PATH value with only its absolute entries, or `value` itself when it has no relative one, or no absolute one to keep. `pnpm exec` puts `./node_modules/.bin` first, and an empty entry is the working directory: a relative entry names another directory in each directory a tool runs in, so the `node` a tool's launcher runs could not be told apart, and none of its runs would be remembered (cache.ts, `shimNode`). pnpm puts the absolute `<root>/node_modules/.bin` there too, so no program is lost.

*Takes `value` (optional text), optional `delimiter`, and optional `isAbsolute`; returns optional text.*

Returns nothing (`undefined`) if the value is missing, splits `value` on delimiter, filters the entries to items where the entry is absolute, and returns whether the absolute's length is the entries' length or the absolute's length is `0 ? value : absolute.join(delim…`.

*Source: [path-entries.ts:10–15](../../../../packages/vibestack/src/path-entries.ts#L10-L15)*
