# capacitor.ts

*Source: [packages/create-vibestack/src/modules/capacitor.ts](../../../../../packages/create-vibestack/src/modules/capacitor.ts) · TypeScript · rev `dd3f433c8004`*

## Behavior

### `isRecord(value)`

*Takes `value`; returns yes/no flag.*

Returns whether the value is an object and the value is set and the value is not an array.

*Source: [capacitor.ts:6–8](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L6-L8)*

### `findWebAppDir(targetDir)`

*Takes `targetDir` (text); returns text.*

- Walks through each direction in `["apps/app", "apps/web"]`:
  - Returns the direction if `fs.existsSync(path.join(targetDir, rel, "package.json"))`.
- Returns "apps/app".

*Source: [capacitor.ts:10–17](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L10-L17)*

### `applyCapacitorModule(targetDir, plan)`

*Takes `targetDir` (text) and `plan` (`ScaffoldPlan`).*

```mermaid
flowchart TD
    s1(["applyCapacitorModule"])
    s2{"!plan.modules.includes(capacitor)?"}
    s1 --> s2
    s3["Return void"]
    s2 -- "Yes" --> s3
    s4["findWebAppDir(targetDir)"]
    s2 --> s4
    s5["Builds path from targetDir / appRel"]
    s4 --> s5
    s6["Builds path from appDir / package.json"]
    s5 --> s6
    s7["Set app package name"]
    s6 --> s7
    s8{"fs.existsSync(pkgPath)?"}
    s7 --> s8
    s9["Parses fs.readFileSync(pkgPath, utf8) as JS…"]
    s8 -- "Yes" --> s9
    s10["Builds path from targetDir / package.json"]
    s8 --> s10
    s11{"the app package name exists and fs.existsSy…?"}
    s10 --> s11
    s12["Parses fs.readFileSync(rootPkgPath, utf8) a…"]
    s11 -- "Yes" --> s12
    s13["Builds path from appDir / scripts / capacitor…"]
    s11 --> s13
    s14["Creates directory path.dirname(releaseScriptP…"]
    s13 --> s14
    s15["Writes file releaseScriptPath"]
    s14 --> s15
    s16["Set app ID"]
    s15 --> s16
    s17["Set cap config"]
    s16 --> s17
    s18["Creates directory appDir"]
    s17 --> s18
    s19["Writes file path.join(appDir, capacitor.confi…"]
    s18 --> s19
    s20["Builds path from targetDir / .gitignore"]
    s19 --> s20
    s21{"fs.existsSync(gitignorePath)?"}
    s20 --> s21
    s22["Reads file gitignorePath"]
    s21 -- "Yes" --> s22
    s23["Builds path from targetDir / spec / nativeBri…"]
    s21 --> s23
    s24{"!fs.existsSync(bridgeSpecPath)?"}
    s23 --> s24
    s25["Creates directory path.dirname(bridgeSpecPa…"]
    s24 -- "Yes" --> s25
```

- Returns if `!plan.modules.includes("capacitor")`.
- Calls `findWebAppDir(targetDir)`.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Sets the app package name to nothing (`undefined`).
- When `fs.existsSync(pkgPath)`:
  - Parses `fs.readFileSync(pkgPath, "utf8")` as JSON.
  - When the parsed is a record:
    - If the parsed's name is a string and the parsed's name is non-empty, updates the app package name to the parsed's name.
    - Sets the scripts to the parsed's scripts when the parsed's scripts is a record, otherwise an empty object.
    - Sets the deps to the parsed's dependencies when the parsed's dependencies is a record, otherwise an empty object.
    - Sets the dev deps to the parsed's dev dependencies when the parsed's dev dependencies is a record, otherwise an empty object.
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
    - Writes file `pkgPath`.
- Builds a temporary path alongside the destination.
- When the app package name exists and `fs.existsSync(rootPkgPath)`:
  - Parses `fs.readFileSync(rootPkgPath, "utf8")` as JSON.
  - When the parsed root is a record:
    - Sets the root scripts to the parsed root's scripts when the parsed root's scripts is a record, otherwise an empty object.
    - Updates `rootScripts["cap:sync"] = `pnpm --filter ${appPkgName} run cap:sync``.
    - Updates `rootScripts["cap:release"] = `pnpm --filter ${appPkgName} run cap:release``.
    - Updates `rootScripts["package:mobile"] = `pnpm --filter ${appPkgName} run package:mobile``.
    - Updates `parsedRoot.scripts = rootScripts`.
    - Writes file `rootPkgPath`.
- Builds a temporary path alongside the destination.
- Creates directory `path.dirname(releaseScriptPath)`.
- Writes file `releaseScriptPath`.
- Sets the app ID to ``dev.vibestack.${toIdent(plan.projectName)}``.
- Sets the cap config to ``import type { CapacitorConfig } from "@capacitor/cli"; const isProd = process.env.…`.
- Creates directory `appDir`.
- Writes file `path.join(appDir, "capacitor.config.ts")`.
- Builds a temporary path alongside the destination.
- When `fs.existsSync(gitignorePath)`:
  - Reads file `gitignorePath`.
  - If `!existing.includes(".vibestack-cap-dev.json")`, writes file `gitignorePath`.
- Builds a temporary path alongside the destination.
- When `!fs.existsSync(bridgeSpecPath)`:
  - Creates directory `path.dirname(bridgeSpecPath)`.
  - Writes file `bridgeSpecPath`.

*Source: [capacitor.ts:58–150](../../../../../packages/create-vibestack/src/modules/capacitor.ts#L58-L150)*
