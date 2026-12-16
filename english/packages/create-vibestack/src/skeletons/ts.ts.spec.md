# ts.ts

*Source: [packages/create-vibestack/src/skeletons/ts.ts](../../../../../packages/create-vibestack/src/skeletons/ts.ts) · TypeScript · rev `8b7cd79af60b`*

## Behavior

### `scaffoldSpecsOnly(plan)`

*Takes `plan` (`ScaffoldPlan`).*

Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:14–44](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L14-L44)*

### `buildTsShellSources(isPlain)`

*Takes `isPlain` (`boolean`); returns `{ readonly shellCode: string; readonly driverCode: string; readonly testCode: string; }`.*

Returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { createMachine, type Pl…` when the is plain exists, otherwise returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { Effect } from "effect"…`.

*Source: [ts.ts:46–211](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L46-L211)*

### `buildTsWebFiles(projectName, isPlain)`

*Takes `projectName` (`string`) and `isPlain` (`boolean`); returns `Record<string, string>`.*

Returns whether `{ "apps/app/index.html": `<!doctype html> <html lang="en"> <head> <meta charset="UTF-8" /…`.

*Source: [ts.ts:213–289](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L213-L289)*

### `scaffoldTypeScript(plan)`

*Takes `plan` (`ScaffoldPlan`).*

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
- Sets the app dev deps to `{ "@types/node": "^26.6.6", typescript: "^6.0.3", vibestack: plan.vibestackVersion,…`.
- If the is plain is missing, updates `appDevDeps["@effect/vitest"] = "4.1.6"`.
- When the has react exists:
  - Updates `appDevDeps["@types/react"] = "^19.3.0"`.
  - Updates `appDevDeps["@types/react-dom"] = "^19.3.0"`.
  - Updates `appDevDeps["@vitejs/plugin-react"] = "^6.3.0"`.
  - Updates `appDevDeps.vite = "8.3.5"`.
- Sets the root dev deps to `{ "@eslint/js": "^10.0.1", eslint: "^10.14.0", typescript: "^6.0.3", "typescript-es…`.
- Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:291–395](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L291-L395)*
