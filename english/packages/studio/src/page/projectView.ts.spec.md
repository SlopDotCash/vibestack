# projectView.ts

*Source: [packages/studio/src/page/projectView.ts](../../../../../packages/studio/src/page/projectView.ts) · TypeScript · rev `2d2bf1619e30`*

## Behavior

### `formatAppCommand(script)`

Display a package.json script with `pnpm ` and a full configured `studio.dev` command as-is.

*Takes `script` (text); returns text.*

Trims whitespace from `script`, then returns `/[\s=/]/.test(trimmed) ? trimmed : `pnpm ${trimmed}``.

*Source: [projectView.ts:7–10](../../../../../packages/studio/src/page/projectView.ts#L7-L10)*

### `shouldFetchComponents(snap)`

Whether Studio should request `/api/components` for `snap` (false for non-React repos or projects known to lack a catalog).

*Takes `snap` (`Snapshot`); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["shouldFetchComponents"])
    s2["Set project ID"]
    s1 --> s2
    s3{"Object.values(snap.graphs).some((graph) = g…?"}
    s2 --> s3
    s4["Removes projectId from missingComponentsPro…"]
    s3 -- "Yes" --> s4
    s5{"the missing components projects already con…?"}
    s3 --> s5
    s6["Return false"]
    s5 -- "Yes" --> s6
    s7["Trims whitespace from snap.app.script"]
    s5 --> s7
    s8{"the script exists and NON_REACT_APP_COMMAND…?"}
    s7 --> s8
    s9["Return false"]
    s8 -- "Yes" --> s9
    s10(["Return true"])
    s8 --> s10
```

- Sets the project ID to the snap's project ID.
- When `Object.values(snap.graphs).some((graph) => graph.components.length > 0)`:
  - Removes the project ID from the missing components projects.
  - Returns true.
- Returns false if the missing components projects already contains the project ID.
- Trims whitespace from `snap.app.script`.
- Returns false when the script exists and `NON_REACT_APP_COMMAND.test(script)`, otherwise returns true.

*Source: [projectView.ts:13–23](../../../../../packages/studio/src/page/projectView.ts#L13-L23)*

### `markComponentsUnavailable(projectId)`

Remember that `projectId` returned 404 for `/api/components` so later refreshes do not re-poll it.

*Takes `projectId` (text).*

Adds the project ID to the missing components projects.

*Source: [projectView.ts:26–28](../../../../../packages/studio/src/page/projectView.ts#L26-L28)*
