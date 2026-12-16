# alchemy.ts

*Source: [packages/create-vibestack/src/modules/alchemy.ts](../../../../../packages/create-vibestack/src/modules/alchemy.ts) · TypeScript · rev `333018ef0815`*

## Behavior

### `stripAlchemyFromPackageJson(pkgPath)`

*Takes `pkgPath` (`string`).*

- Calls `stripPackageJsonEntries( pkgPath, ALCHEMY_DEPS, ["dev:cf", "deploy", "deploy:plan", "te…`.
- Returns if `!fs.existsSync(pkgPath)`.
- Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))` (as `parsed`).
- **If** `isPlainRecord(parsed)` and `isPlainRecord(parsed.scripts)` and `parsed.scripts.typecheck` is a string:
  - Calls `parsed.scripts.typecheck.replace(/\s*&&\s*tsc\s+--noEmit\s+-p\s+deploy\/tsconfig\.json/…` (as `cleaned`).
  - **If** `cleaned` is not `parsed.scripts.typecheck`:
    - Updates `parsed.scripts.typecheck = cleaned`.
    - Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

*Source: [alchemy.ts:14–29](../../../../../packages/create-vibestack/src/modules/alchemy.ts#L14-L29)*

### `applyAlchemyModule(targetDir, plan)`

*Takes `targetDir` (`string`) and `plan` (`ScaffoldPlan`).*

- **If** `plan.withoutModules.includes("alchemy")`:
  - Calls `fs.rmSync(path.join(targetDir, "alchemy.run.ts"), { force: true })`.
  - Calls `fs.rmSync(path.join(targetDir, "apps", "app", "deploy"), { recursive: true, force: true…`.
  - Calls `stripAlchemyFromPackageJson(path.join(targetDir, "package.json"))`.
  - Calls `stripAlchemyFromPackageJson(path.join(targetDir, "apps", "app", "package.json"))`.
  - Calls `stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), ALCHEMY_DEPS)`.
  - Calls `stripTurboReferences(path.join(targetDir, "turbo.json"), { removeTasks: ["test:deploy",…`.
  - Calls `updateTextFile( path.join(targetDir, ".github", "workflows", "check.yml"), (content) =>…`.
  - Calls `updateTextFile( path.join(targetDir, ".gitignore"), (content) => content.replace(/^\.(?…`.
  - Returns.
- Returns if `!plan.modules.includes("alchemy")` or `plan.usesDefaultOmakase`.
- Calls `path.join(targetDir, "package.json")` (as `rootPkgPath`).
- Returns if `!fs.existsSync(rootPkgPath)`.
- Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))` (as `parsed`).
- **If** `isPlainRecord(parsed)`:
  - Sets `scripts` to `parsed.scripts` when `isPlainRecord(parsed.scripts)`, otherwise `{}`.
  - Updates `scripts["dev:cf"] = "ALCHEMY_FAST_DISTILLED=1 alchemy dev"`.
  - Updates `parsed.scripts = scripts`.
  - Sets `devDeps` to `parsed.devDependencies` when `isPlainRecord(parsed.devDependencies)`, otherwise `{}`.
  - Updates `devDeps.alchemy = "2.0.0-beta.85"`.
  - Updates `devDeps["@alchemy.run/cloudflare"] = "2.0.0-beta.85"`.
  - Updates `parsed.devDependencies = devDeps`.
  - Calls `fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.
- Calls `path.join(targetDir, "alchemy.run.ts")` (as `alchemyPath`).
- If `!fs.existsSync(alchemyPath)`, calls `fs.writeFileSync( alchemyPath, `import alchemy from "alchemy"; const app = await alchem…`.

*Source: [alchemy.ts:31–82](../../../../../packages/create-vibestack/src/modules/alchemy.ts#L31-L82)*
