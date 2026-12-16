# design-system.ts

*Source: [packages/create-vibestack/src/modules/design-system.ts](../../../../../packages/create-vibestack/src/modules/design-system.ts) · TypeScript · rev `cb37fba53352`*

## Behavior

### `stripDesignSystemFromPackageJson(pkgPath)`

*Takes `pkgPath` (text).*

Calls `stripPackageJsonEntries(pkgPath, ["@repo/design-system", "@repo/ui"])`.

*Source: [design-system.ts:27–29](../../../../../packages/create-vibestack/src/modules/design-system.ts#L27-L29)*

### `applyDesignSystemModule(targetDir, plan)`

*Takes `targetDir` (text) and `plan` (`ScaffoldPlan`).*

```mermaid
flowchart TD
    s1(["applyDesignSystemModule"])
    s2{"plan.withoutModules.includes(design-system)?"}
    s1 --> s2
    s3["fs.rmSync(path.join(targetDir, packages, de…"]
    s2 -- "Yes" --> s3
    s4{"!plan.modules.includes(design-system) or pl…?"}
    s2 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["Builds path from targetDir / packages / desig…"]
    s4 --> s6
    s7{"!fs.existsSync(dsDir)?"}
    s6 --> s7
    s8["Creates directory dsDir"]
    s7 -- "Yes" --> s8
    s9["Builds path from targetDir / pnpm-workspace.y…"]
    s7 --> s9
    s10{"fs.existsSync(wsPath)?"}
    s9 --> s10
    s11["Reads file wsPath"]
    s10 -- "Yes" --> s11
```

- When `plan.withoutModules.includes("design-system")`:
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
- Builds a temporary path alongside the destination.
- When `!fs.existsSync(dsDir)`:
  - Creates directory `dsDir`.
  - Writes file `path.join(dsDir, "package.json")`.
  - Writes file `path.join(dsDir, "tokens.json")`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(wsPath)`:
  - Reads file `wsPath`.
  - If `!current.includes("packages/*")`, writes file `wsPath`.

*Source: [design-system.ts:31–96](../../../../../packages/create-vibestack/src/modules/design-system.ts#L31-L96)*
