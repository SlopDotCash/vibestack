# Module Specification: `ts.ts`

- **Source:** `packages/create-vibestack/src/skeletons/ts.ts` (TypeScript, rev `8b7cd79af60b`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `scaffoldSpecsOnly` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

<details>
<summary>Details & Provenance (`ts.ts:L14-L44`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/ts.ts:14-44` (offsets `277..1245`, hash `6f412dc283dd`)

</details>

### `buildTsShellSources` (function)

- **Inputs:** `isPlain: boolean`
- **Contract (declared/inferred):** Returns `{ readonly shellCode: string; readonly driverCode: string; readonly testCode: string; }`

**Execution sequence:**
1. **If** `isPlain`:
   1. Returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { createMachine, type Pl…`.
2. Returns `{ shellCode: `// spec/counter/index.md, "Story: Count up" import { Effect } from "effect"…`.

<details>
<summary>Details & Provenance (`ts.ts:L46-L211`, status: explained)</summary>

- Raw return type: `{ readonly shellCode: string; readonly driverCode: string; readonly testCode: string; }`
- Source span: `packages/create-vibestack/src/skeletons/ts.ts:46-211` (offsets `1247..6765`, hash `8ed7ed9cd7ad`)

</details>

### `buildTsWebFiles` (function)

- **Inputs:** `projectName: string`, `isPlain: boolean`
- **Contract (declared/inferred):** Returns `Record<string, string>`

**Execution sequence:**
1. Returns `{ "apps/app/index.html": `<!doctype html> <html lang="en"> <head> <meta charset="UTF-8" /…`.

<details>
<summary>Details & Provenance (`ts.ts:L213-L289`, status: explained)</summary>

- Raw return type: `Record<string, string>`
- Source span: `packages/create-vibestack/src/skeletons/ts.ts:213-289` (offsets `6767..10156`, hash `186d3323fce3`)

</details>

### `scaffoldTypeScript` (exported function)

- **Inputs:** `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Sets `appPackage` to ``${workspacePackagePrefix(plan)}app``.
2. Sets `isApi` to `plan.target.kind === "builtin" && plan.target.name === "ts-api"`.
3. Sets `isPlain` to `plan.runtime === "plain"`.
4. Sets `hasReact` to `!isApi`.
5. Stores as `{ shellCode, driverCode, testCode }`: Calls `buildTsShellSources(isPlain)`.
6. Sets `appDeps` to `{}`.
7. **If** `!isPlain`:
   1. Mutates state: appDeps.effect = "4.1.6".
8. **If** `hasReact`:
   1. Mutates state: appDeps.react = "^19.3.1".
   2. Mutates state: appDeps["react-dom"] = "^19.3.1".
9. Sets `appDevDeps` to `{ "@types/node": "^26.6.6", typescript: "^6.0.3", vibestack: plan.vibestackVersion,…`.
10. **If** `!isPlain`:
   1. Mutates state: appDevDeps["@effect/vitest"] = "4.1.6".
11. **If** `hasReact`:
   1. Mutates state: appDevDeps["@types/react"] = "^19.3.0".
   2. Mutates state: appDevDeps["@types/react-dom"] = "^19.3.0".
   3. Mutates state: appDevDeps["@vitejs/plugin-react"] = "^6.3.0".
   4. Mutates state: appDevDeps.vite = "8.3.5".
12. Sets `rootDevDeps` to `{ "@eslint/js": "^10.0.1", eslint: "^10.14.0", typescript: "^6.0.3", "typescript-es…`.
13. Calls `writeFiles(plan.targetDir, { ".gitignore": DEFAULT_GITIGNORE, ".nvmrc": "26.13.0\n", ".…`.

<details>
<summary>Details & Provenance (`ts.ts:L291-L395`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/skeletons/ts.ts:291-395` (offsets `10158..14078`, hash `3c66b354b139`)

</details>
