# projectView.ts

*Source: [packages/studio/src/page/projectView.ts](../../../../../packages/studio/src/page/projectView.ts) · TypeScript · rev `2d2bf1619e30`*

## Behavior

### `formatAppCommand(script)`

Display a package.json script with `pnpm ` and a full configured `studio.dev` command as-is.

*Takes `script` (`string`); returns `string`.*

Calls `script.trim()` (as `trimmed`), then returns `/[\s=/]/.test(trimmed) ? trimmed : `pnpm ${trimmed}``.

*Source: [projectView.ts:7–10](../../../../../packages/studio/src/page/projectView.ts#L7-L10)*

### `shouldFetchComponents(snap)`

Whether Studio should request `/api/components` for `snap` (false for non-React repos or projects known to lack a catalog).

*Takes `snap` (`Snapshot`); returns `boolean`.*

- Sets `projectId` to `snap.project.id`.
- **If** `Object.values(snap.graphs).some((graph) => graph.components.length > 0)`:
  - Removes `projectId` from `missingComponentsProjects`.
  - Returns `true`.
- Returns `false` if `missingComponentsProjects` already contains `projectId`.
- Calls `snap.app.script?.trim()` (as `script`).
- Returns `false` if `script` and `NON_REACT_APP_COMMAND.test(script)`.
- Returns `true`.

*Source: [projectView.ts:13–23](../../../../../packages/studio/src/page/projectView.ts#L13-L23)*

### `markComponentsUnavailable(projectId)`

Remember that `projectId` returned 404 for `/api/components` so later refreshes do not re-poll it.

*Takes `projectId` (`string`).*

Calls `missingComponentsProjects.add(projectId)`.

*Source: [projectView.ts:26–28](../../../../../packages/studio/src/page/projectView.ts#L26-L28)*
