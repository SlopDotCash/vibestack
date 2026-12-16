# Module Specification: `capacitor.ts`

- **Source:** `packages/create-vibestack/src/modules/capacitor.ts` (TypeScript, rev `dd3f433c8004`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Behaviors

### `isRecord` (function)

- **Inputs:** `value: unknown`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Returns `typeof value === "object" && value !== null && !Array.isArray(value)`.

<details>
<summary>Details & Provenance (`capacitor.ts:L6-L8`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/create-vibestack/src/modules/capacitor.ts:6-8` (offsets `155..305`, hash `63fadc97fdd5`)

</details>

### `findWebAppDir` (function)

- **Inputs:** `targetDir: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **Loops (for-of)** over `const rel of ["apps/app", "apps/web"]`:
   1. **If** `fs.existsSync(path.join(targetDir, rel, "package.json"))`:
      1. Returns `rel`.
2. Returns `"apps/app"`.

<details>
<summary>Details & Provenance (`capacitor.ts:L10-L17`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/create-vibestack/src/modules/capacitor.ts:10-17` (offsets `307..525`, hash `eddab8783d03`)

</details>

### `applyCapacitorModule` (exported function)

- **Inputs:** `targetDir: string`, `plan: ScaffoldPlan`
- **Contract (declared/inferred):** Returns `void`

**Execution sequence:**
1. **If** `!plan.modules.includes("capacitor")`:
   1. Returns `void`.
2. Stores as `appRel`: Calls `findWebAppDir(targetDir)`.
3. Stores as `appDir`: Calls `path.join(targetDir, appRel)`.
4. Stores as `pkgPath`: Calls `path.join(appDir, "package.json")`.
5. Sets `appPkgName` to `undefined`.
6. **If** `fs.existsSync(pkgPath)`:
   1. Stores as `parsed`: Calls `JSON.parse(fs.readFileSync(pkgPath, "utf8"))`.
   2. **If** `isRecord(parsed)`:
      1. **If** `typeof parsed.name === "string" && parsed.name.length > 0`:
         1. Mutates state: appPkgName = parsed.name.
      2. Sets `scripts` to `isRecord(parsed.scripts) ? parsed.scripts : {}`.
      3. Sets `deps` to `isRecord(parsed.dependencies) ? parsed.dependencies : {}`.
      4. Sets `devDeps` to `isRecord(parsed.devDependencies) ? parsed.devDependencies : {}`.
      5. Mutates state: scripts["cap:sync"] = "NODE_ENV=production npx cap sync".
      6. Mutates state: scripts["cap:release"] = "node scripts/capacitor-release.mjs".
      7. Mutates state: scripts["package:mobile"] = "node scripts/capacitor-release.mjs".
      8. Mutates state: deps["@capacitor/core"] = "^7.0.0".
      9. Mutates state: devDeps["@capacitor/cli"] = "^7.0.0".
      10. Mutates state: devDeps["@capacitor/ios"] = "^7.0.0".
      11. Mutates state: devDeps["@capacitor/android"] = "^7.0.0".
      12. Mutates state: parsed.scripts = scripts.
      13. Mutates state: parsed.dependencies = deps.
      14. Mutates state: parsed.devDependencies = devDeps.
      15. Calls `fs.writeFileSync(pkgPath, `${JSON.stringify(parsed, null, 2)}\n`)`.
7. Stores as `rootPkgPath`: Calls `path.join(targetDir, "package.json")`.
8. **If** `appPkgName && fs.existsSync(rootPkgPath)`:
   1. Stores as `parsedRoot`: Calls `JSON.parse(fs.readFileSync(rootPkgPath, "utf8"))`.
   2. **If** `isRecord(parsedRoot)`:
      1. Sets `rootScripts` to `isRecord(parsedRoot.scripts) ? parsedRoot.scripts : {}`.
      2. Mutates state: rootScripts["cap:sync"] = `pnpm --filter ${appPkgName} run cap:sync`.
      3. Mutates state: rootScripts["cap:release"] = `pnpm --filter ${appPkgName} run cap:release`.
      4. Mutates state: rootScripts["package:mobile"] = `pnpm --filter ${appPkgName} run package:mobile`.
      5. Mutates state: parsedRoot.scripts = rootScripts.
      6. Calls `fs.writeFileSync(rootPkgPath, `${JSON.stringify(parsedRoot, null, 2)}\n`)`.
9. Stores as `releaseScriptPath`: Calls `path.join(appDir, "scripts", "capacitor-release.mjs")`.
10. Calls `fs.mkdirSync(path.dirname(releaseScriptPath), { recursive: true })`.
11. Calls `fs.writeFileSync(releaseScriptPath, CAPACITOR_RELEASE_SCRIPT)`.
12. Sets `appId` to ``dev.vibestack.${toIdent(plan.projectName)}``.
13. Sets `capConfig` to ``import type { CapacitorConfig } from "@capacitor/cli"; const isProd = process.env.…`.
14. Calls `fs.mkdirSync(appDir, { recursive: true })`.
15. Calls `fs.writeFileSync(path.join(appDir, "capacitor.config.ts"), capConfig)`.
16. Stores as `gitignorePath`: Calls `path.join(targetDir, ".gitignore")`.
17. **If** `fs.existsSync(gitignorePath)`:
   1. Stores as `existing`: Calls `fs.readFileSync(gitignorePath, "utf8")`.
   2. **If** `!existing.includes(".vibestack-cap-dev.json")`:
      1. Calls `fs.writeFileSync(gitignorePath, `${existing.trimEnd()}\n.vibestack-cap-dev.json\n`)`.
18. Stores as `bridgeSpecPath`: Calls `path.join(targetDir, "spec", "nativeBridge.md")`.
19. **If** `!fs.existsSync(bridgeSpecPath)`:
   1. Calls `fs.mkdirSync(path.dirname(bridgeSpecPath), { recursive: true })`.
   2. Calls `fs.writeFileSync( bridgeSpecPath, `# Native Bridge Capacitor native plugin bindings che…`.

<details>
<summary>Details & Provenance (`capacitor.ts:L58-L150`, status: explained)</summary>

- Raw return type: `void`
- Source span: `packages/create-vibestack/src/modules/capacitor.ts:58-150` (offsets `1953..5671`, hash `2711e255a2f9`)

</details>
