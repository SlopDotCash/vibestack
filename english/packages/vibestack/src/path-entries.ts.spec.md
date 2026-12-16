# Module Specification: `path-entries.ts`

- **Source:** `packages/vibestack/src/path-entries.ts` (TypeScript, rev `263520c53d11`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `absoluteEntries` (exported function)

- **Author intent (jsdoc):** A PATH value with only its absolute entries, or `value` itself when it has no relative one, or no absolute one to keep. `pnpm exec` puts `./node_modules/.bin` first, and an empty entry is the working directory: a relative entry names another directory in each directory a tool runs in, so the `node` a tool's launcher runs could not be told apart, and none of its runs would be remembered (cache.ts, `shimNode`). pnpm puts the absolute `<root>/node_modules/.bin` there too, so no program is lost.
- **Inputs:** `value: string | undefined`, `delimiter: any`, `isAbsolute: any`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `value === undefined`:
   1. Returns `undefined`.
2. Stores as `entries`: Calls `value.split(delimiter)`.
3. Stores as `absolute`: Calls `entries.filter((entry) => isAbsolute(entry))`.
4. Returns `absolute.length === entries.length || absolute.length === 0 ? value : absolute.join(delim…`.

<details>
<summary>Details & Provenance (`path-entries.ts:L10-L15`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/vibestack/src/path-entries.ts:10-15` (offsets `551..948`, hash `dfa42b04b3df`)

</details>
