# ts.ts

*Source: [packages/create-vibestack/src/skeletons/ts.ts](../../../../../packages/create-vibestack/src/skeletons/ts.ts) · TypeScript · rev `8b7cd79af60b`*

## Behavior

### `scaffoldSpecsOnly(plan)`

*Takes `plan: ScaffoldPlan`.*

Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:14–44](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L14-L44)*

### `buildTsShellSources(isPlain)`

*Takes `isPlain: boolean`; returns `{ readonly shellCode: string; readonly driverCode: string; readonly testCode: string; }`.*

Returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { createMachine, type Pl…` if `isPlain`, then returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { Effect } from "effect"…`.

*Source: [ts.ts:46–211](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L46-L211)*

### `buildTsWebFiles(projectName, isPlain)`

*Takes `projectName: string`, `isPlain: boolean`; returns `Record<string, string>`.*

Returns `{ "apps/app/index.html": `<!doctype html> <html lang="en"> <head> <meta charset="UTF-8" /…`.

*Source: [ts.ts:213–289](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L213-L289)*

### `scaffoldTypeScript(plan)`

*Takes `plan: ScaffoldPlan`.*

- Computes `appPackage` as ``${workspacePackagePrefix(plan)}app``.
- Computes `isApi` as `plan.target.kind === "builtin" && plan.target.name === "ts-api"`.
- Computes `isPlain` as `plan.runtime === "plain"`.
- Computes `hasReact` as `!isApi`.
- Calls `buildTsShellSources(isPlain)` (as `{ shellCode, driverCode, testCode }`).
- Computes `appDeps` as `{}`.
- If `isPlain` is missing or false, updates `appDeps.effect = "4.1.6"`.
- **If** `hasReact`:
  - Updates `appDeps.react = "^19.3.1"`.
  - Updates `appDeps["react-dom"] = "^19.3.1"`.
- Computes `appDevDeps` as `{ "@types/node": "^26.6.6", typescript: "^6.0.3", vibestack: plan.vibestackVersion,…`.
- If `isPlain` is missing or false, updates `appDevDeps["@effect/vitest"] = "4.1.6"`.
- **If** `hasReact`:
  - Updates `appDevDeps["@types/react"] = "^19.3.0"`.
  - Updates `appDevDeps["@types/react-dom"] = "^19.3.0"`.
  - Updates `appDevDeps["@vitejs/plugin-react"] = "^6.3.0"`.
  - Updates `appDevDeps.vite = "8.3.5"`.
- Computes `rootDevDeps` as `{ "@eslint/js": "^10.0.1", eslint: "^10.14.0", typescript: "^6.0.3", "typescript-es…`.
- Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

*Source: [ts.ts:291–395](../../../../../packages/create-vibestack/src/skeletons/ts.ts#L291-L395)*
