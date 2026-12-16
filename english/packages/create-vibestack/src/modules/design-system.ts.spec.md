# Module Specification: `design-system.ts`

- **Source:** `packages/create-vibestack/src/modules/design-system.ts` (TypeScript, rev `cb37fba53352`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `stripDesignSystemFromPackageJson` (function)

- **Inputs:** `pkgPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `stripPackageJsonEntries(pkgPath, ["@repo/design-system", "@repo/ui"])`.

<details>
<summary>Details & Provenance (`design-system.ts:L27-L29`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/design-system.ts:27-29` (offsets `626..767`, hash `ae083ff95754`)

</details>

### `applyDesignSystemModule` (exported function)

- **Inputs:** `targetDir: string`, `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `plan.withoutModules.includes("design-system")`:
   1. Calls `fs.rmSync(path.join(targetDir, "packages", "design-system"), { recursive: true, force: …`.
   2. Calls `fs.rmSync(path.join(targetDir, "packages", "ui"), { recursive: true, force: true })`.
   3. Calls `stripDesignSystemFromPackageJson(path.join(targetDir, "package.json"))`.
   4. Calls `stripDesignSystemFromPackageJson(path.join(targetDir, "apps", "app", "package.json"))`.
   5. Calls `stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), DESIGN_SYSTEM_CA…`.
   6. Calls `stripTurboReferences(path.join(targetDir, "turbo.json"), { removeTasks: ["@repo/ui#gen"…`.
   7. Calls `updateTextFile( path.join(targetDir, ".github", "workflows", "check.yml"), (content) =>…`.
   8. Calls `updateTextFile( path.join(targetDir, "eslint.config.js"), (content) => content.replace(…`.
   9. Returns `void`.
2. **If** `!plan.modules.includes("design-system") || plan.usesDefaultOmakase`:
   1. Returns `void`.
3. Stores as `dsDir`: Calls `path.join(targetDir, "packages", "design-system")`.
4. **If** `!fs.existsSync(dsDir)`:
   1. Calls `fs.mkdirSync(dsDir, { recursive: true })`.
   2. Calls `fs.writeFileSync( path.join(dsDir, "package.json"), json({ name: `${workspacePackagePre…`.
   3. Calls `fs.writeFileSync( path.join(dsDir, "tokens.json"), json({ color: { surface: { $type: "c…`.
5. Stores as `wsPath`: Calls `path.join(targetDir, "pnpm-workspace.yaml")`.
6. **If** `fs.existsSync(wsPath)`:
   1. Stores as `current`: Calls `fs.readFileSync(wsPath, "utf8")`.
   2. **If** `!current.includes("packages/*")`:
      1. Calls `fs.writeFileSync(wsPath, `${current.trimEnd()}\n - packages/*\n`)`.

<details>
<summary>Details & Provenance (`design-system.ts:L31-L96`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/design-system.ts:31-96` (offsets `769..3464`, hash `e8596cdc2ef5`)

</details>
