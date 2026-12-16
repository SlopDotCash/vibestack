# projectView.ts

*Source: [packages/studio/src/page/projectView.ts](../../../../../packages/studio/src/page/projectView.ts) · TypeScript · rev `2d2bf1619e30`*

## Behavior

### `formatAppCommand(script)`

Display a package.json script with `pnpm ` and a full configured `studio.dev` command as-is.

*Takes `script` (`string`); returns `string`.*

Calls `script.trim()`, then returns `/[\s=/]/.test(trimmed) ? trimmed : `pnpm ${trimmed}``.

*Source: [projectView.ts:7–10](../../../../../packages/studio/src/page/projectView.ts#L7-L10)*

### `shouldFetchComponents(snap)`

Whether Studio should request `/api/components` for `snap` (false for non-React repos or projects known to lack a catalog).

*Takes `snap` (`Snapshot`); returns `boolean`.*

- Sets the project ID to the snap's project ID.
- When `Object.values(snap.graphs).some((graph) => graph.components.length > 0)`:
  - Removes the project ID from the missing components projects.
  - Returns true.
- Returns false if the missing components projects already contains the project ID.
- Calls `snap.app.script?.trim()`.
- Returns false when the script exists and `NON_REACT_APP_COMMAND.test(script)`, otherwise returns true.

*Source: [projectView.ts:13–23](../../../../../packages/studio/src/page/projectView.ts#L13-L23)*

### `markComponentsUnavailable(projectId)`

Remember that `projectId` returned 404 for `/api/components` so later refreshes do not re-poll it.

*Takes `projectId` (`string`).*

Adds the project ID to the missing components projects.

*Source: [projectView.ts:26–28](../../../../../packages/studio/src/page/projectView.ts#L26-L28)*
