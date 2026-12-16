# ts.ts

*Source: [packages/create-vibestack/src/skeletons/ts.ts](../../../../../packages/create-vibestack/src/skeletons/ts.ts) · TypeScript · rev `8b7cd79af60b`*

## Behavior

### `scaffoldSpecsOnly(plan)`

*Takes `plan` (`ScaffoldPlan`).*

Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:14–44](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L14-L44)*

### `buildTsShellSources(isPlain)`

*Takes `isPlain` (yes/no flag); returns `{ readonly shellCode: string; readonly driverCode: string; readonly testCode: string; }`.*

Returns an object containing `shellCode` and `createMachine` when the is plain exists, otherwise returns an object containing `shellCode` and `Effect`.

*Source: [ts.ts:46–211](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L46-L211)*

### `buildTsWebFiles(projectName, isPlain)`

*Takes `projectName` (text) and `isPlain` (yes/no flag); returns map from text to text.*

Returns `{ "apps/app/index.html": `<!doctype html> <html lang="en"> <head> <meta charset="UTF-8" /…`.

*Source: [ts.ts:213–289](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L213-L289)*

### `scaffoldTypeScript(plan)`

*Takes `plan` (`ScaffoldPlan`).*

```mermaid
flowchart TD
    s1(["scaffoldTypeScript"])
    s2["Set app package"]
    s1 --> s2
    s3["Set is API"]
    s2 --> s3
    s4["Set is plain"]
    s3 --> s4
    s5["Set has react"]
    s4 --> s5
    s6["buildTsShellSources(isPlain)"]
    s5 --> s6
    s7["Set app deps"]
    s6 --> s7
    s8{"the is plain is missing?"}
    s7 --> s8
    s9["appDeps.effect = 4.1.6"]
    s8 -- "Yes" --> s9
    s10{"the has react exists?"}
    s8 --> s10
    s11["appDeps.react = ^19.3.1"]
    s10 -- "Yes" --> s11
    s12["Set app dev deps"]
    s10 --> s12
    s13{"the is plain is missing?"}
    s12 --> s13
    s14["appDevDeps[@effect/vitest] = 4.1.6"]
    s13 -- "Yes" --> s14
    s15{"the has react exists?"}
    s13 --> s15
    s16["appDevDeps[@types/react] = ^19.3.0"]
    s15 -- "Yes" --> s16
    s17["Set root dev deps"]
    s15 --> s17
    s18["writeFiles(plan.targetDir, { .gitignore: DEFA…"]
    s17 --> s18
```

- Sets the app package to ``${workspacePackagePrefix(plan)}app``.
- Sets the is API to plan.target.kind === "builtin" && plan.target.name === "ts-api.
- Sets the is plain to plan.runtime === "plain.
- Sets the has react to `!isApi`.
- Calls `buildTsShellSources(isPlain)`.
- Sets the app deps to an empty object.
- If the is plain is missing, updates `appDeps.effect = "4.1.6"`.
- When the has react exists:
  - Updates `appDeps.react = "^19.3.1"`.
  - Updates `appDeps["react-dom"] = "^19.3.1"`.
- Sets the app dev deps to an object containing `typescript` and `vibestack`.
- If the is plain is missing, updates `appDevDeps["@effect/vitest"] = "4.1.6"`.
- When the has react exists:
  - Updates `appDevDeps["@types/react"] = "^19.3.0"`.
  - Updates `appDevDeps["@types/react-dom"] = "^19.3.0"`.
  - Updates `appDevDeps["@vitejs/plugin-react"] = "^6.3.0"`.
  - Updates `appDevDeps.vite = "8.3.5"`.
- Sets the root dev deps to an object containing `eslint` and `typescript`.
- Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:291–395](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L291-L395)*
