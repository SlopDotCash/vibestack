# capacitor.ts

*Source: [packages/create-vibestack/src/modules/capacitor.ts](../../../../../packages/create-vibestack/src/modules/capacitor.ts) · TypeScript · rev `dd3f433c8004`*

## Behavior

### `isRecord(value)`

*Takes `value`; returns `boolean`.*

Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

*Source: [capacitor.ts:6–8](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L6-L8)*

### `findWebAppDir(targetDir)`

*Takes `targetDir` (`string`); returns `string`.*

- **For each `rel` in `["apps/app", "apps/web"]`:**
  - Returns `rel` if `fs.existsSync(path.join(targetDir, rel, "package.json"))`.
- Returns `"apps/app"`.

*Source: [capacitor.ts:10–17](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L10-L17)*

### `applyCapacitorModule(targetDir, plan)`

*Takes `targetDir` (`string`) and `plan` (`ScaffoldPlan`).*

- Returns if `!plan.modules.includes("capacitor")`.
- Calls `findWebAppDir(targetDir)` (as `appRel`).
- Calls `path.join(targetDir, appRel)` (as `appDir`).
- Calls `path.join(appDir, "package.json")` (as `pkgPath`).
- Sets `appPkgName` to `undefined`.
- **If** `fs.existsSync(pkgPath)`:
  - Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))` (as `parsed`).
  - **If** `isRecord(parsed)`:
    - If `parsed.name` is a string and `parsed.name` is non-empty, updates `appPkgName = parsed.name`.
    - Sets `scripts` to `parsed.scripts` when `isRecord(parsed.scripts)`, otherwise `{}`.
    - Sets `deps` to `parsed.dependencies` when `isRecord(parsed.dependencies)`, otherwise `{}`.
    - Sets `devDeps` to `parsed.devDependencies` when `isRecord(parsed.devDependencies)`, otherwise `{}`.
    - Updates `scripts["cap:sync"] = "NODE_ENV=production npx cap sync"`.
    - Updates `scripts["cap:release"] = "node scripts/capacitor-release.mjs"`.
    - Updates `scripts["package:mobile"] = "node scripts/capacitor-release.mjs"`.
    - Updates `deps["@capacitor/core"] = "^7.0.0"`.
    - Updates `devDeps["@capacitor/cli"] = "^7.0.0"`.
    - Updates `devDeps["@capacitor/ios"] = "^7.0.0"`.
    - Updates `devDeps["@capacitor/android"] = "^7.0.0"`.
    - Updates `parsed.scripts = scripts`.
    - Updates `parsed.dependencies = deps`.
    - Updates `parsed.devDependencies = devDeps`.
    - Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.
- Calls `path.join(targetDir, "package.json")` (as `rootPkgPath`).
- **If** `appPkgName` and `fs.existsSync(rootPkgPath)`:
  - Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))` (as `parsedRoot`).
  - **If** `isRecord(parsedRoot)`:
    - Sets `rootScripts` to `parsedRoot.scripts` when `isRecord(parsedRoot.scripts)`, otherwise `{}`.
    - Updates `rootScripts["cap:sync"] = `pnpm --filter ${appPkgName} run cap:sync``.
    - Updates `rootScripts["cap:release"] = `pnpm --filter ${appPkgName} run cap:release``.
    - Updates `rootScripts["package:mobile"] = `pnpm --filter ${appPkgName} run package:mobile``.
    - Updates `parsedRoot.scripts = rootScripts`.
    - Calls `fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsedRoot, null, 2)}\n`)`.
- Calls `path.join(appDir, "scripts", "capacitor-release.mjs")` (as `releaseScriptPath`).
- Calls `fs.mkdirSync(path.dirname(releaseScriptPath), { recursive: true })`.
- Calls `fs.writeFileSync(releaseScriptPath, CAPACITOR_RELEASE_SCRIPT)`.
- Sets `appId` to ``dev.vibestack.${toIdent(plan.projectName)}``.
- Sets `capConfig` to ``import type { CapacitorConfig } from "@capacitor/cli"; const isProd = process.env.…`.
- Calls `fs.mkdirSync(appDir, { recursive: true })`.
- Calls `fs.writeFileSync(path.join(appDir, "capacitor.config.ts"), capConfig)`.
- Calls `path.join(targetDir, ".gitignore")` (as `gitignorePath`).
- **If** `fs.existsSync(gitignorePath)`:
  - Calls `fs.readFileSync(gitignorePath, "utf8")` (as `existing`).
  - If `!existing.includes(".vibestack-cap-dev.json")`, calls `fs.writeFileSync(gitignorePath, `${existing.trimEnd()}\n.vibestack-cap-dev.json\n`)`.
- Calls `path.join(targetDir, "spec", "nativeBridge.md")` (as `bridgeSpecPath`).
- **If** `!fs.existsSync(bridgeSpecPath)`:
  - Calls `fs.mkdirSync(path.dirname(bridgeSpecPath), { recursive: true })`.
  - Calls `fs.writeFileSync( bridgeSpecPath, `# Native Bridge Capacitor native plugin bindings che…`.

*Source: [capacitor.ts:58–150](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L58-L150)*
