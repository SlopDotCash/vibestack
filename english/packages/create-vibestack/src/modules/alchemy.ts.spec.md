# Module Specification: `alchemy.ts`

- **Source:** `packages/create-vibestack/src/modules/alchemy.ts` (TypeScript, rev `333018ef0815`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Behaviors

### `stripAlchemyFromPackageJson` (function)

- **Inputs:** `pkgPath: string`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. Calls `stripPackageJsonEntries( pkgPath, ALCHEMY_DEPS, ["dev:cf", "deploy", "deploy:plan", "te…`.
2. **If** `!fs.existsSync(pkgPath)`:
   1. Returns `void`.
3. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
4. **If** `isPlainRecord(parsed) && isPlainRecord(parsed.scripts) && typeof parsed.scripts…`:
   1. Stores as `cleaned`: Calls `parsed.scripts.typecheck.replace(/\s*&&\s*tsc\s+--noEmit\s+-p\s+deploy\/tsconfig\.json/…`.
   2. **If** `cleaned !== parsed.scripts.typecheck`:
      1. Mutates state: parsed.scripts.typecheck = cleaned.
      2. Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.

<details>
<summary>Details & Provenance (`alchemy.ts:L14-L29`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/alchemy.ts:14-29` (offsets `354..1047`, hash `ac7ed31222c3`)

</details>

### `applyAlchemyModule` (exported function)

- **Inputs:** `targetDir: string`, `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `plan.withoutModules.includes("alchemy")`:
   1. Calls `fs.rmSync(path.join(targetDir, "alchemy.run.ts"), { force: true })`.
   2. Calls `fs.rmSync(path.join(targetDir, "apps", "app", "deploy"), { recursive: true, force: true…`.
   3. Calls `stripAlchemyFromPackageJson(path.join(targetDir, "package.json"))`.
   4. Calls `stripAlchemyFromPackageJson(path.join(targetDir, "apps", "app", "package.json"))`.
   5. Calls `stripWorkspaceCatalogKeys(path.join(targetDir, "pnpm-workspace.yaml"), ALCHEMY_DEPS)`.
   6. Calls `stripTurboReferences(path.join(targetDir, "turbo.json"), { removeTasks: ["test:deploy",…`.
   7. Calls `updateTextFile( path.join(targetDir, ".github", "workflows", "check.yml"), (content) =>…`.
   8. Calls `updateTextFile( path.join(targetDir, ".gitignore"), (content) => content.replace(/^\.(?…`.
   9. Returns `void`.
2. **If** `!plan.modules.includes("alchemy") || plan.usesDefaultOmakase`:
   1. Returns `void`.
3. Stores as `rootPkgPath`: Calls `path.join(targetDir, "package.json")`.
4. **If** `!fs.existsSync(rootPkgPath)`:
   1. Returns `void`.
5. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))`.
6. **If** `isPlainRecord(parsed)`:
   1. Sets `scripts` to `isPlainRecord(parsed.scripts) ? parsed.scripts : {}`.
   2. Mutates state: scripts["dev:cf"] = "ALCHEMY_FAST_DISTILLED=1 alchemy dev".
   3. Mutates state: parsed.scripts = scripts.
   4. Sets `devDeps` to `isPlainRecord(parsed.devDependencies) ? parsed.devDependencies : {}`.
   5. Mutates state: devDeps.alchemy = "2.0.0-beta.85".
   6. Mutates state: devDeps["@alchemy.run/cloudflare"] = "2.0.0-beta.85".
   7. Mutates state: parsed.devDependencies = devDeps.
   8. Calls `fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.
7. Stores as `alchemyPath`: Calls `path.join(targetDir, "alchemy.run.ts")`.
8. **If** `!fs.existsSync(alchemyPath)`:
   1. Calls `fs.writeFileSync( alchemyPath, `import alchemy from "alchemy"; const app = await alchem…`.

<details>
<summary>Details & Provenance (`alchemy.ts:L31-L82`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/alchemy.ts:31-82` (offsets `1049..3188`, hash `c7e3ae507006`)

</details>
