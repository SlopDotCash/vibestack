# design-system.ts

*Source: [packages/create-vibestack/src/modules/design-system.ts](../../../../../packages/create-vibestack/src/modules/design-system.ts) · TypeScript · rev `cb37fba53352`*

## Behavior

### `stripDesignSystemFromPackageJson(pkgPath)`

*Takes `pkgPath` (`string`).*

Calls `stripPackageJsonEntries(pkgPath, ["@repo/design-system", "@repo/ui"])`.

*Source: [design-system.ts:27–29](../../../../../packages/create-vibestack/src/modules/design-system.ts#L27-L29)*

### `applyDesignSystemModule(targetDir, plan)`

*Takes `targetDir` (`string`) and `plan` (`ScaffoldPlan`).*

- **If** `plan.withoutModules.includes("design-system")`:
  - Calls `fs.rmSync(path.join(targetDir, "packages", "design-system"), { recursive: true, force: …`.
  - Calls `fs.rmSync(path.join(targetDir, "packages", "ui"), { recursive: true, force: true })`.
  - Calls `stripDesignSystemFromPackageJson(path.join(targetDir, "package.json"))`.
  - Calls `stripDesignSystemFromPackageJson(path.join(targetDir, "apps", "app", "package.json"))`.
  - Calls `stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), DESIGN_SYSTEM_CA…`.
  - Calls `stripTurboReferences(path.join(targetDir, "turbo.json"), { removeTasks: ["@repo/ui#gen"…`.
  - Calls `updateTextFile( path.join(targetDir, ".github", "workflows", "check.yml"), (content) =>…`.
  - Calls `updateTextFile( path.join(targetDir, "eslint.config.js"), (content) => content.replace(…`.
  - Returns.
- Returns if `!plan.modules.includes("design-system")` or `plan.usesDefaultOmakase`.
- Calls `path.join(targetDir, "packages", "design-system")` (as `dsDir`).
- **If** `!fs.existsSync(dsDir)`:
  - Calls `fs.mkdirSync(dsDir, { recursive: true })`.
  - Calls `fs.writeFileSync( path.join(dsDir, "package.json"), json({ name: `${workspacePackagePre…`.
  - Calls `fs.writeFileSync( path.join(dsDir, "tokens.json"), json({ color: { surface: { $type: "c…`.
- Calls `path.join(targetDir, "pnpm-workspace.yaml")` (as `wsPath`).
- **If** `fs.existsSync(wsPath)`:
  - Calls `fs.readFileSync(wsPath, "utf8")` (as `current`).
  - If `!current.includes("packages/*")`, calls `fs.writeFileSync(wsPath, `${current.trimEnd()}\n - packages/*\n`)`.

*Source: [design-system.ts:31–96](../../../../../packages/create-vibestack/src/modules/design-system.ts#L31-L96)*
