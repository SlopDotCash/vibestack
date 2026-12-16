# alchemy.ts

*Source: [packages/create-vibestack/src/modules/alchemy.ts](../../../../../packages/create-vibestack/src/modules/alchemy.ts) · TypeScript · rev `333018ef0815`*

## Behavior

### `stripAlchemyFromPackageJson(pkgPath)`

*Takes `pkgPath` (text).*

```mermaid
flowchart TD
    s1(["stripAlchemyFromPackageJson"])
    s2["stripPackageJsonEntries( pkgPath, ALCHEMY_DEP…"]
    s1 --> s2
    s3{"!fs.existsSync(pkgPath)?"}
    s2 --> s3
    s4["Return void"]
    s3 -- "Yes" --> s4
    s5["Parses fs.readFileSync(pkgPath, utf8) as JSON"]
    s3 --> s5
    s6{"the parsed is a plain record and the parsed…?"}
    s5 --> s6
    s7["parsed.scripts.typecheck.replace(/\s*&&\s*t…"]
    s6 -- "Yes" --> s7
```

- Calls `stripPackageJsonEntries( pkgPath, ALCHEMY_DEPS, ["dev:cf", "deploy", "deploy:plan", "te…`.
- Returns if `!fs.existsSync(pkgPath)`.
- Parses `fs.readFileSync(pkgPath, "utf8")` as JSON.
- When the parsed is a plain record and the parsed's scripts is a plain record and the parsed's scripts typecheck is a string:
  - Calls `parsed.scripts.typecheck.replace(/\s*&&\s*tsc\s+--noEmit\s+-p\s+deploy\/tsconfig\.json/…`.
  - When the cleaned is not the parsed's scripts typecheck:
    - Updates `parsed.scripts.typecheck = cleaned`.
    - Writes file `pkgPath`.

*Source: [alchemy.ts:14–29](../../../../../packages/create-vibestack/src/modules/alchemy.ts#L14-L29)*

### `applyAlchemyModule(targetDir, plan)`

*Takes `targetDir` (text) and `plan` (`ScaffoldPlan`).*

```mermaid
flowchart TD
    s1(["applyAlchemyModule"])
    s2{"plan.withoutModules.includes(alchemy)?"}
    s1 --> s2
    s3["fs.rmSync(path.join(targetDir, alchemy.run.…"]
    s2 -- "Yes" --> s3
    s4{"!plan.modules.includes(alchemy) or plan.use…?"}
    s2 --> s4
    s5["Return void"]
    s4 -- "Yes" --> s5
    s6["Builds path from targetDir / package.json"]
    s4 --> s6
    s7{"!fs.existsSync(rootPkgPath)?"}
    s6 --> s7
    s8["Return void"]
    s7 -- "Yes" --> s8
    s9["Parses fs.readFileSync(rootPkgPath, utf8) as …"]
    s7 --> s9
    s10{"the parsed is a plain record?"}
    s9 --> s10
    s11["Handle branch"]
    s10 -- "Yes" --> s11
    s12["Builds path from targetDir / alchemy.run.ts"]
    s10 --> s12
    s13{"!fs.existsSync(alchemyPath)?"}
    s12 --> s13
    s14["Writes file alchemyPath"]
    s13 -- "Yes" --> s14
```

- When `plan.withoutModules.includes("alchemy")`:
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
- Builds a temporary path alongside the destination.
- Returns if `!fs.existsSync(rootPkgPath)`.
- Parses `fs.readFileSync(rootPkgPath, "utf8")` as JSON.
- When the parsed is a plain record:
  - Sets the scripts to the parsed's scripts when the parsed's scripts is a plain record, otherwise an empty object.
  - Updates `scripts["dev:cf"] = "ALCHEMY_FAST_DISTILLED=1 alchemy dev"`.
  - Updates `parsed.scripts = scripts`.
  - Sets the dev deps to the parsed's dev dependencies when the parsed's dev dependencies is a plain record, otherwise an empty object.
  - Updates `devDeps.alchemy = "2.0.0-beta.85"`.
  - Updates `devDeps["@alchemy.run/cloudflare"] = "2.0.0-beta.85"`.
  - Updates `parsed.devDependencies = devDeps`.
  - Writes file `rootPkgPath`.
- Builds a temporary path alongside the destination.
- If `!fs.existsSync(alchemyPath)`, writes file `alchemyPath`.

*Source: [alchemy.ts:31–82](../../../../../packages/create-vibestack/src/modules/alchemy.ts#L31-L82)*
