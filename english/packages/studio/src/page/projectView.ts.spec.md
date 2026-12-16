# Module Specification: `projectView.ts`

- **Source:** `packages/studio/src/page/projectView.ts` (TypeScript, rev `2d2bf1619e30`)
- **Coverage:** 5 explained · 0 partial · 0 opaque (5 declarations)

## Behaviors

### `formatAppCommand` (exported function)

- **Author intent (jsdoc):** Display a package.json script with `pnpm ` and a full configured `studio.dev` command as-is.
- **Inputs:** `script: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `trimmed`: Calls `script.trim()`.
2. Returns `/[\s=/]/.test(trimmed) ? trimmed : `pnpm ${trimmed}``.

<details>
<summary>Details & Provenance (`projectView.ts:L7-L10`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/page/projectView.ts:7-10` (offsets `326..482`, hash `35ff53c9b9b2`)

</details>

### `shouldFetchComponents` (exported function)

- **Author intent (jsdoc):** Whether Studio should request `/api/components` for `snap` (false for non-React repos or projects known to lack a catalog).
- **Inputs:** `snap: Snapshot`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Sets `projectId` to `snap.project.id`.
2. **If** `Object.values(snap.graphs).some((graph) => graph.components.length > 0)`:
   1. Mutates state: Removes `projectId` from `missingComponentsProjects`.
   2. Returns `true`.
3. **If** `missingComponentsProjects.has(projectId)`:
   1. Returns `false`.
4. Stores as `script`: Calls `snap.app.script?.trim()`.
5. **If** `script && NON_REACT_APP_COMMAND.test(script)`:
   1. Returns `false`.
6. Returns `true`.

<details>
<summary>Details & Provenance (`projectView.ts:L13-L23`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/page/projectView.ts:13-23` (offsets `615..1054`, hash `062e8958abe9`)

</details>

### `markComponentsUnavailable` (exported function)

- **Author intent (jsdoc):** Remember that `projectId` returned 404 for `/api/components` so later refreshes do not re-poll it.
- **Inputs:** `projectId: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `missingComponentsProjects.add(projectId)`.

<details>
<summary>Details & Provenance (`projectView.ts:L26-L28`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/studio/src/page/projectView.ts:26-28` (offsets `1162..1276`, hash `32e56e6b468a`)

</details>
