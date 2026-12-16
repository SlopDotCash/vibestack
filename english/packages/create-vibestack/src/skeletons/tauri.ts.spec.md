# tauri.ts

*Source: [packages/create-vibestack/src/skeletons/tauri.ts](../../../../../packages/create-vibestack/src/skeletons/tauri.ts) · TypeScript · rev `5d8512bec033`*

## Behavior

### `scaffoldTauri(plan)`

*Takes `plan` (`ScaffoldPlan`).*

- Calls `toIdent(plan.projectName)`.
- Sets the core name to ``${ident}_core``.
- Sets the tauri name to ``${ident}_tauri``.
- Sets the gen crate name to "crates_core_gen".
- Calls `writeFiles(plan.targetDir, { ".gitignore": `${DEFAULT_GITIGNORE}target/\nsrc-tauri/targ…`.

*Source: [tauri.ts:26–259](../../../../../packages/create-vibestack/src/skeletons/tauri.ts#L26-L259)*
