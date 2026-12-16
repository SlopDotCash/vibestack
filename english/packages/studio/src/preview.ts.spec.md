# Module Specification: `preview.ts`

- **Source:** `packages/studio/src/preview.ts` (TypeScript, rev `519628256f65`)
- **Coverage:** 45 explained · 0 partial · 0 opaque (45 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export interface | `PreviewInfo` | `url: string \| null`, `mode: "embedded" \| "storybook" \| "none"`, `error?: string` | `preview.ts:L13-L17` |
| interface | `PreviewModuleNode` | `url?: string`, `type?: string` | `preview.ts:L19-L22` |
| interface | `PreviewModuleGraph` | `getModuleById: PreviewModuleNode \| undefined`, `invalidateModule: void` | `preview.ts:L24-L27` |
| interface | `PreviewHotChannel` | `send: void` | `preview.ts:L29-L31` |
| interface | `PreviewServer` | `httpServer?: { address(): { port: number } \| string \| null; once?(event: string, lis…`, `watcher?: { add(paths: string \| readonly string[]): void; on(event: string, liste…`, `moduleGraph?: PreviewModuleGraph`, `ws?: PreviewHotChannel`, `environments?: { client?: { moduleGraph?: PreviewModuleGraph; hot?: PreviewHotChannel;…`, `middlewares: { use( fn: ( req: { url?: string; headers?: Record<string, string \| str…`, `transformIndexHtml: Promise<string>`, `listen: Promise<unknown>`, `close: Promise<void>` | `preview.ts:L33-L63` |
| interface | `PreviewPlugin` | `name: string`, `enforce?: "pre" \| "post"`, `configureServer?: void`, `closeWatcher?: void`, `resolveId?: string \| undefined`, `load?: string \| undefined` | `preview.ts:L65-L72` |
| type | `CreateViteServer` | (config: Record<string, unknown>) => Promise<PreviewServer> | `preview.ts:L74` |
| type | `PluginFactory` | () => unknown | `preview.ts:L75` |
| interface | `PreviewEntry` | `ready: Promise<PreviewInfo>`, `server?: PreviewServer`, `allowedOrigins: Set<string>` | `preview.ts:L77-L81` |
| interface | `CachedTokens` | `file: string`, `mtimeMs: number`, `size: number`, `tokens: Tokens`, `tokensCssText: string`, `themeCssText: string` | `preview.ts:L172-L179` |
| export interface | `StudioOverrides` | readonly `dev?: string`, readonly `build?: string`, readonly `check?: string`, readonly `components?: boolean` | `preview.ts:L235-L240` |

## Behaviors

### `firstHeader` (function)

- **Inputs:** `headers: Record<string, string | string[] | undefined> |…`, `name: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `value` to `headers?.[name]`.
2. Returns `Array.isArray(value) ? value[0] : value`.

<details>
<summary>Details & Provenance (`preview.ts:L90-L93`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/preview.ts:90-93` (offsets `2887..3096`, hash `2588a2903617`)

</details>

### `isAllowedOrigin` (function)

- **Inputs:** `origin: string | undefined`, `allowedOrigins: Set<string>`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!origin`:
   1. Returns `false`.
2. Returns `allowedOrigins.size > 0 ? allowedOrigins.has(origin) : LOCAL_ORIGIN_RE.test(origin)`.

<details>
<summary>Details & Provenance (`preview.ts:L95-L98`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/preview.ts:95-98` (offsets `3098..3315`, hash `c1b49d480149`)

</details>

### `siblingMetaFile` (function)

- **Inputs:** `root: string`, `relFile: string`
- **Contract (declared/inferred):** Returns `string | null`

**Execution sequence:**
1. **If** `!relFile || relFile.includes("\0") || relFile.includes("\\")`:
   1. Returns `null`.
2. Sets `realRoot` to `undefined`.
3. **Runs protected scope** with failure handling:
   1. Mutates state: realRoot = fs.realpathSync(root).
   **On failure** (`any exception`):
      1. Returns `null`.
4. Stores as `clean`: Calls `relFile.replace(/^\/+/, "")`.
5. Stores as `stem`: Calls `clean.replace(/\.[jt]sx?$/, "")`.
6. **Loops (for-of)** over `const ext of [".meta.tsx", ".meta.ts"]`:
   1. Stores as `resolved`: Calls `path.resolve(realRoot, `${stem}${ext}`)`.
   2. **If** `!resolved.startsWith(realRoot + path.sep)`:
      1. **[Opaque expression]** `continue;` (`preview.ts:L112`).
   3. **If** `!fs.existsSync(resolved)`:
      1. **[Opaque expression]** `continue;` (`preview.ts:L113`).
   4. **Runs protected scope** with failure handling:
      1. Stores as `realCandidate`: Calls `fs.realpathSync(resolved)`.
      2. **If** `!realCandidate.startsWith(realRoot + path.sep)`:
         1. **[Opaque expression]** `continue;` (`preview.ts:L116`).
      3. Returns result of: Calls `path.relative(realRoot, realCandidate).split(path.sep).join("/")`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`preview.ts:L119`).
7. Returns `null`.

<details>
<summary>Details & Provenance (`preview.ts:L100-L123`, status: explained)</summary>

- Raw return type: `string | null`
- Source span: `packages/studio/src/preview.ts:100-123` (offsets `3317..4151`, hash `7fbbe0070b43`)

</details>

### `hasRunnableComponents` (function)

- **Inputs:** `root: string`, `components?: ComponentIndex`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. **If** `!components?.components.length`:
   1. Returns `false`.
2. Returns result of: Calls `components.components.some((c) => /\.[jt]sx$/.test(c.source.file) && fs.existsSync(path…`.

<details>
<summary>Details & Provenance (`preview.ts:L138-L141`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/preview.ts:138-141` (offsets `4607..4871`, hash `20d17673a74d`)

</details>

### `configuredTokenPaths` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `configFile`: Calls `path.join(root, "vibestack.json")`.
2. **If** `!fs.existsSync(configFile)`:
   1. Returns `[]`.
3. **Runs protected scope** with failure handling:
   1. Stores as `raw`: Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))`.
   2. **If** `!raw || typeof raw !== "object"`:
      1. Returns `[]`.
   3. Sets `record` to `raw`.
   4. Sets `found` to `[]`.
   5. **If** `typeof record.tokens === "string"`:
      1. Calls `found.push(path.resolve(root, record.tokens))`.
   6. **If** `record.design && typeof record.design === "object"`:
      1. Sets `design` to `record.design`.
      2. **If** `typeof design.tokens === "string"`:
         1. Calls `found.push(path.resolve(root, design.tokens))`.
   7. Returns `found`.
   **On failure** (`any exception`):
      1. Returns `[]`.

<details>
<summary>Details & Provenance (`preview.ts:L143-L160`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/preview.ts:143-160` (offsets `4873..5610`, hash `a13068117bd5`)

</details>

### `findProjectTokensFile` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Sets `candidates` to `[ ...configuredTokenPaths(root), path.join(root, "tokens.json"), path.join(root, "p…`.
2. Returns result of: Calls `candidates.find((file) => fs.existsSync(file))`.

<details>
<summary>Details & Provenance (`preview.ts:L162-L170`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/preview.ts:162-170` (offsets `5612..5978`, hash `5607759df11c`)

</details>

### `readProjectTokensCached` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `CachedTokens | undefined`

**Execution sequence:**
1. Stores as `cached`: Calls `tokensCache.get(root)`.
2. Sets `tokenFile` to `cached && fs.existsSync(cached.file) ? cached.file : findProjectTokensFile(root)`.
3. **If** `!tokenFile`:
   1. Mutates state: Removes `root` from `tokensCache`.
   2. Returns `undefined`.
4. Stores as `stat`: Calls `fs.statSync(tokenFile, { throwIfNoEntry: false })`.
5. **If** `!stat?.isFile()`:
   1. Mutates state: Removes `root` from `tokensCache`.
   2. Returns `undefined`.
6. **If** `cached && cached.file === tokenFile && cached.mtimeMs === stat.mtimeMs && cache…`:
   1. Returns `cached`.
7. **Runs protected scope** with failure handling:
   1. Stores as `tokens`: Calls `parseTokens(JSON.parse(fs.readFileSync(tokenFile, "utf8")))`.
   2. Sets `entry` to `{ file: tokenFile, mtimeMs: stat.mtimeMs, size: stat.size, tokens, tokensCssText: t…`.
   3. Mutates state: Stores `root` → `entry` in `tokensCache`.
   4. Returns `entry`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L183-L213`, status: explained)</summary>

- Raw return type: `CachedTokens | undefined`
- Source span: `packages/studio/src/preview.ts:183-213` (offsets `6180..7139`, hash `6ed5e150137b`)

</details>

### `ownerDirsFor` (function)

- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Sets `dirs` to `new Set<string>()`.
2. **Loops (for-of)** over `const group of ["apps", "packages"]`:
   1. Stores as `dir`: Calls `path.join(root, group)`.
   2. **If** `!fs.existsSync(dir)`:
      1. **[Opaque expression]** `continue;` (`preview.ts:L219`).
   3. **Runs protected scope** with failure handling:
      1. **Loops (for-of)** over `const entry of fs.readdirSync(dir, { withFileTypes: true })`:
         1. **If** `entry.isDirectory()`:
            1. Calls `dirs.add(path.join(dir, entry.name))`.
      **On failure** (`any exception`): handles via `undefined`.
3. **Runs protected scope** with failure handling:
   1. **Loops (for-of)** over `const rel of Object.values(loadConfig(root).spec.owners)`:
      1. Stores as `full`: Calls `path.join(root, rel)`.
      2. **If** `fs.existsSync(full)`:
         1. Calls `dirs.add(full)`.
   **On failure** (`any exception`): handles via `undefined`.
4. Returns `[...dirs]`.

<details>
<summary>Details & Provenance (`preview.ts:L215-L233`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/preview.ts:215-233` (offsets `7141..7763`, hash `1a94c2a3d4df`)

</details>

### `readStudioConfig` (exported function)

- **Author intent (jsdoc):** Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `StudioOverrides`

**Execution sequence:**
1. Sets `readFileJson` to `(file: string): unknown => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, …`.
2. Sets `pick` to `(raw: unknown): StudioOverrides | undefined => { if (!raw || typeof raw !== "object…`.
3. **Runs protected scope** with failure handling:
   1. Stores as `fromVs`: Calls `pick(readFileJson(path.join(root, "vibestack.json")))`.
   2. **If** `fromVs`:
      1. Returns `fromVs`.
   **On failure** (`any exception`): handles via `undefined`.
4. **Runs protected scope** with failure handling:
   1. Stores as `pkg`: Calls `readFileJson(path.join(root, "package.json"))`.
   2. Stores as `fromPkg`: Calls `pick(pkg?.vibestack)`.
   3. **If** `fromPkg`:
      1. Returns `fromPkg`.
   **On failure** (`any exception`): handles via `undefined`.
5. Returns `{}`.

<details>
<summary>Details & Provenance (`preview.ts:L243-L267`, status: explained)</summary>

- Raw return type: `StudioOverrides`
- Source span: `packages/studio/src/preview.ts:243-267` (offsets `8015..9278`, hash `1923ddc8461d`)

</details>

### `hasReactOwner` (exported function)

- **Author intent (jsdoc):** Whether `root` should expose React/UI Components and embedded preview in Studio. @throws {never}
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `studio`: Calls `readStudioConfig(root)`. *(callee intent: Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never})*
2. **If** `studio.components === false`:
   1. Returns `false`.
3. **If** `studio.components === true`:
   1. Returns `true`.
4. **Runs protected scope** with failure handling:
   1. Stores as `config`: Calls `loadConfig(root)`.
   2. Stores as `owners`: Calls `Object.values(config.spec.ownerConfigs)`.
   3. **If** `owners.length > 0`:
      1. Returns result of: Calls `owners.some((owner) => (owner.lang === "vibelang" || owner.lang === "ts" || owner.targe…`.
   4. **If** `config.rootOwner.faces.react === false`:
      1. Returns `false`.
   5. Sets `isTsLike` to `config.rootOwner.lang === "vibelang" || config.rootOwner.lang === "ts" || config.ro…`.
   6. **If** `!isTsLike`:
      1. Returns `false`.
   7. **If** `!fs.existsSync(path.join(root, "package.json")) && detectOwnerLang(root) !== un…`:
      1. Returns `false`.
   8. Returns `true`.
   **On failure** (`any exception`):
      1. Returns `fs.existsSync(path.join(root, "package.json")) || detectOwnerLang(root) === undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L270-L294`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/src/preview.ts:270-294` (offsets `9384..10470`, hash `14b50c5df405`)

</details>

### `searchDirs` (function)

- **Inputs:** `root: string`, `studioRoot: string`
- **Contract (declared/inferred):** Returns `string[]`

**Execution sequence:**
1. Stores as `workspaceChildren`: Calls `ownerDirsFor(root)`.
2. Stores as `repoRoot`: Calls `path.resolve(studioRoot, "..", "..")`.
3. Returns `[...new Set([root, ...workspaceChildren, studioRoot, repoRoot])]`.

<details>
<summary>Details & Provenance (`preview.ts:L296-L300`, status: explained)</summary>

- Raw return type: `string[]`
- Source span: `packages/studio/src/preview.ts:296-300` (offsets `10472..10719`, hash `de4deb344ac1`)

</details>

### `esmEntryFromExports` (function)

- **Inputs:** `exp: unknown`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. **If** `typeof exp === "string"`:
   1. Returns `exp`.
2. **If** `!exp || typeof exp !== "object"`:
   1. Returns `undefined`.
3. Sets `record` to `exp`.
4. **If** `"." in record`:
   1. Returns result of: Calls `esmEntryFromExports(record["."])`.
5. **Loops (for-of)** over `const key of ["import", "node", "default"]`:
   1. **If** `key in record`:
      1. Stores as `found`: Calls `esmEntryFromExports(record[key])`.
      2. **If** `found`:
         1. Returns `found`.
6. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L302-L314`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/preview.ts:302-314` (offsets `10721..11191`, hash `218bcb5f47d2`)

</details>

### `resolvePackageFromDir` (function)

- **Inputs:** `dir: string`, `specifier: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Stores as `pkgJson`: Calls `path.join(dir, "package.json")`.
2. **If** `fs.existsSync(pkgJson)`:
   1. **Runs protected scope** with failure handling:
      1. Returns result of: Calls `createRequire(pkgJson).resolve(specifier)`.
      **On failure** (`any exception`): handles via `undefined`.
3. Stores as `depDir`: Calls `path.join(dir, "node_modules", ...specifier.split("/"))`.
4. Stores as `depPkgFile`: Calls `path.join(depDir, "package.json")`.
5. **If** `!fs.existsSync(depPkgFile)`:
   1. Returns `undefined`.
6. **Runs protected scope** with failure handling:
   1. Stores as `depPkg`: Calls `JSON.parse(fs.readFileSync(depPkgFile, "utf8"))`.
   2. Sets `entry` to `esmEntryFromExports(depPkg.exports) ?? (typeof depPkg.module === "string" ? depPkg.…`.
   3. Stores as `resolved`: Calls `path.resolve(depDir, entry)`.
   4. Returns `fs.existsSync(resolved) ? resolved : undefined`.
   **On failure** (`any exception`):
      1. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L316-L339`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/preview.ts:316-339` (offsets `11193..12195`, hash `9b3eb5374a03`)

</details>

### `loadFromDirs` (function)

- **Inputs:** `dirs: string[]`, `specifier: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<unknown>`

**Execution sequence:**
1. **Loops (for-of)** over `const dir of dirs`:
   1. Stores as `resolved`: Calls `resolvePackageFromDir(dir, specifier)`.
   2. **If** `!resolved`:
      1. **[Opaque expression]** `continue;` (`preview.ts:L344`).
   3. **Runs protected scope** with failure handling:
      1. Returns result of: Awaits `import(pathToFileURL(resolved).href)`.
      **On failure** (`any exception`):
         1. **[Opaque expression]** `continue;` (`preview.ts:L348`).
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L341-L352`, status: explained)</summary>

- Raw return type: `Promise<unknown>`
- Source span: `packages/studio/src/preview.ts:341-352` (offsets `12197..12525`, hash `52b4762c169b`)

</details>

### `extractCreateServer` (function)

- **Inputs:** `mod: unknown`
- **Contract (declared/inferred):** Returns `CreateViteServer | undefined`

**Execution sequence:**
1. **If** `mod && typeof mod === "object" && "createServer" in mod`:
   1. Sets `fn` to `(mod as { createServer: unknown }).createServer`.
   2. **If** `typeof fn === "function"`:
      1. Returns `fn`.
2. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L354-L360`, status: explained)</summary>

- Raw return type: `CreateViteServer | undefined`
- Source span: `packages/studio/src/preview.ts:354-360` (offsets `12527..12821`, hash `2af06636d5e2`)

</details>

### `extractPluginFactory` (function)

- **Inputs:** `mod: unknown`
- **Contract (declared/inferred):** Returns `PluginFactory | undefined`

**Execution sequence:**
1. **If** `typeof mod === "function"`:
   1. Returns `mod`.
2. **If** `mod && typeof mod === "object" && "default" in mod`:
   1. Sets `def` to `(mod as { default: unknown }).default`.
   2. **If** `typeof def === "function"`:
      1. Returns `def`.
   3. **If** `def && typeof def === "object" && "default" in def`:
      1. Sets `inner` to `(def as { default: unknown }).default`.
      2. **If** `typeof inner === "function"`:
         1. Returns `inner`.
3. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L362-L373`, status: explained)</summary>

- Raw return type: `PluginFactory | undefined`
- Source span: `packages/studio/src/preview.ts:362-373` (offsets `12823..13359`, hash `b84cab24c2c6`)

</details>

### `resolveDepBase` (function)

- **Inputs:** `dirs: string[]`, `dep: string`
- **Contract (declared/inferred):** Returns `string | undefined`

**Execution sequence:**
1. Returns result of: Calls `dirs.find((dir) => fs.existsSync(path.join(dir, "node_modules", dep)))`.

<details>
<summary>Details & Provenance (`preview.ts:L375-L377`, status: explained)</summary>

- Raw return type: `string | undefined`
- Source span: `packages/studio/src/preview.ts:375-377` (offsets `13361..13518`, hash `ea53d05f9364`)

</details>

### `loadThemeCss` (function)

- **Inputs:** `root: string`, `dirs: string[]`, `useTailwind: boolean`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `cached`: Calls `readProjectTokensCached(root)`.
2. **If** `!useTailwind`:
   1. Returns `cached ? `${cached.tokensCssText}\n` : ""`.
3. Stores as `sources`: Calls `["src", "packages", "apps"] .filter((dir) => fs.existsSync(path.join(root, dir))) .map(…`.
4. Stores as `twBase`: Calls `resolveDepBase(dirs, "tailwindcss")`.
5. Sets `twImport` to `twBase ? `@import "${path.join(twBase, "node_modules", "tailwindcss", "index.css").…`.
6. **If** `!cached`:
   1. Returns ``${twImport}\n${sources}\n``.
7. Stores as `body`: Calls `cached.themeCssText .replace(/@import "tailwindcss"(?:\s+source\([^)]*\))?;/, twImport)…`.
8. Returns ``${body}\n${cached.tokensCssText}\n``.

<details>
<summary>Details & Provenance (`preview.ts:L379-L397`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/preview.ts:379-397` (offsets `13520..14431`, hash `22dd93033e2c`)

</details>

### `inlinePreviewTokensCss` (function)

- **Inputs:** `tokensCssText: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls ``${tokensCssText}html,body{background:var(--background);color:var(--foreground);}`.repl…`.

<details>
<summary>Details & Provenance (`preview.ts:L399-L401`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/preview.ts:399-401` (offsets `14433..14627`, hash `e81522e27fb7`)

</details>

### `previewHtml` (function)

- **Inputs:** `root: string`, `reqUrl: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `theme`: Calls `new URL(reqUrl, "http://127.0.0.1").searchParams.get("theme")`.
2. Sets `htmlClass` to `theme === "dark" || theme === "light" ? ` class="${theme}"` : ""`.
3. Stores as `cached`: Calls `readProjectTokensCached(root)`.
4. Sets `inlineCss` to `cached ? inlinePreviewTokensCss(cached.tokensCssText) : ""`.
5. Returns result of: Calls `[ "<!doctype html>", `<html lang="en"${htmlClass}>`, "<head>", ' <meta charset="utf-8" …`.

<details>
<summary>Details & Provenance (`preview.ts:L403-L423`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/preview.ts:403-423` (offsets `14629..15545`, hash `c0afaf9701d9`)

</details>

### `previewEntryCode` (function)

- **Inputs:** `allowedOrigins: Set<string>`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Stores as `originsLiteral`: Calls `JSON.stringify([...allowedOrigins])`.
2. Returns `` import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from "re…`.

<details>
<summary>Details & Provenance (`preview.ts:L425-L668`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/src/preview.ts:425-668` (offsets `15547..25571`, hash `d1e351a6dff0`)

</details>

### `previewPlugin` (function)

- **Inputs:** `root: string`, `dirs: string[]`, `useTailwind: boolean`, `allowedOrigins: Set<string>`
- **Contract (declared/inferred):** Returns `PreviewPlugin`

**Execution sequence:**
1. Stores as `themeFile`: Calls `path.join(root, "__studio_preview_theme.css")`.
2. Sets `entryId` to ``\0${VIRTUAL_ENTRY}``.
3. Sets `lastThemeCss` to `readProjectTokensCached(root)?.themeCssText`.
4. Sets `detachWatcher` to `undefined`.
5. **Implements service methods:**
   **Method** `configureServer(server)`:
      1. Calls `detachWatcher?.()`.
      2. Mutates state: detachWatcher = undefined.
      3. Sets `canonical` to `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
      4. Stores as `tokensFile`: Calls `findProjectTokensFile(root)`.
      5. **If** `tokensFile && server.watcher`:
         1. Stores as `resolvedTokens`: Calls `canonical(tokensFile)`.
         2. Calls `server.watcher.add(resolvedTokens)`.
         3. Sets `onTokenChange` to `(file: string) => { if (canonical(file) !== resolvedTokens) return; const next = re…`.
         4. Calls `server.watcher.on("change", onTokenChange)`.
         5. Calls `server.watcher.on("add", onTokenChange)`.
         6. Mutates state: detachWatcher = () => { server.watcher?.off?.("change", onTokenChange); ser….
         7. Calls `server.httpServer?.once?.("close", () => { detachWatcher?.(); detachWatcher = undefined…`.
      6. Calls `server.middlewares.use((req, res, next) => { const addr = server.httpServer?.address();…`.
   **Method** `closeWatcher()`:
      1. Calls `detachWatcher?.()`.
      2. Mutates state: detachWatcher = undefined.
   **Method** `resolveId(id)`:
      1. **If** `id === VIRTUAL_ENTRY || id === entryId`:
         1. Returns `entryId`.
      2. **If** `id === VIRTUAL_THEME || id === themeFile`:
         1. Returns `themeFile`.
      3. **If** `id === "storybook/test" || id === VIRTUAL_SB_TEST`:
         1. Returns `VIRTUAL_SB_TEST`.
      4. Returns `undefined`.
   **Method** `load(id)`:
      1. **If** `id === entryId`:
         1. Returns result of: Calls `previewEntryCode(allowedOrigins)`.
      2. **If** `id === themeFile`:
         1. Stores as `tokensFile`: Calls `findProjectTokensFile(root)`.
         2. **If** `tokensFile`:
            1. Calls `this?.addWatchFile?.(tokensFile)`.
         3. Returns result of: Calls `loadThemeCss(root, dirs, useTailwind)`.
      3. **If** `id === VIRTUAL_SB_TEST`:
         1. Returns `STORYBOOK_TEST_SHIM`.
      4. Returns `undefined`.

<details>
<summary>Details & Provenance (`preview.ts:L670-L800`, status: explained)</summary>

- Raw return type: `PreviewPlugin`
- Source span: `packages/studio/src/preview.ts:670-800` (offsets `25573..31556`, hash `fcdd2a95faa3`)

</details>

### `reactAliases` (function)

- **Inputs:** `root: string`, `dirs: string[]`
- **Contract (declared/inferred):** Returns `Record<string, string> | undefined`

**Execution sequence:**
1. **If** `fs.existsSync(path.join(root, "node_modules", "react"))`:
   1. Returns `undefined`.
2. Stores as `base`: Calls `resolveDepBase(dirs, "react-dom")`.
3. **If** `!base || !fs.existsSync(path.join(base, "node_modules", "react"))`:
   1. Returns `undefined`.
4. Returns `{ "react/jsx-dev-runtime": path.join(base, "node_modules", "react", "jsx-dev-runtime.js")…`.

<details>
<summary>Details & Provenance (`preview.ts:L802-L813`, status: explained)</summary>

- Raw return type: `Record<string, string> | undefined`
- Source span: `packages/studio/src/preview.ts:802-813` (offsets `31558..32264`, hash `009fdf0072e2`)

</details>

### `startEmbeddedPreview` (function)

- **Inputs:** `root: string`, `entry: PreviewEntry`
- **Contract (declared/inferred):** Asynchronously returns `Promise<PreviewInfo>`

**Execution sequence:**
1. Stores as `studioRoot`: Calls `path.resolve(import.meta.dirname, "..")`.
2. Stores as `dirs`: Calls `searchDirs(root, studioRoot)`.
3. Stores as `[viteMod, reactMod, tailwindMod, vibela…`: **Runs concurrently**: `loadFromDirs(dirs, "vite")`, `loadFromDirs(dirs, "@vitejs/plugin-react")`, `loadFromDirs(dirs, "@tailwindcss/vite")`, `loadFromDirs(dirs, "vibelang-vite")`
4. Stores as `createViteServer`: Calls `extractCreateServer(viteMod)`.
5. Stores as `reactPlugin`: Calls `extractPluginFactory(reactMod)`.
6. **If** `!createViteServer || !reactPlugin`:
   1. Mutates state: Removes `root` from `servers`.
   2. Returns `{ url: null, mode: "none", error: "vite or @vitejs/plugin-react could not be resolved for…`.
7. Stores as `tailwindPlugin`: Calls `extractPluginFactory(tailwindMod)`.
8. Stores as `vibelangPlugin`: Calls `extractPluginFactory(vibelangMod)`.
9. Sets `plugins` to `[previewPlugin(root, dirs, Boolean(tailwindPlugin), entry.allowedOrigins)]`.
10. **If** `vibelangPlugin`:
   1. Calls `plugins.push(vibelangPlugin(), vibelangHmrGuard())`.
11. Calls `plugins.push(reactPlugin())`.
12. **If** `tailwindPlugin`:
   1. Calls `plugins.push(tailwindPlugin())`.
13. Sets `optimizeDepsInclude` to `[ "react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-run…`.
14. **Loops (for-of)** over `const dep of ["effect", "effect/Effect", "effect/Layer", "effe…`:
   1. **If** `dirs.some((dir) => resolvePackageFromDir(dir, dep) !== undefined)`:
      1. Calls `optimizeDepsInclude.push(dep)`.
15. Stores as `alias`: Calls `reactAliases(root, dirs)`.
16. Sets `allow` to `[...new Set(dirs.filter((dir) => fs.existsSync(dir)))]`.
17. **Runs protected scope** with failure handling:
   1. Stores as `server`: Awaits `createViteServer({ root, configFile: false, cacheDir: path.join(os.tmpdir(), "vibestack…`.
   2. Mutates state: entry.server = server.
   3. Awaits `server.listen()`.
   4. Stores as `addr`: Calls `server.httpServer?.address()`.
   5. **If** `!addr || typeof addr === "string"`:
      1. Closes `server`.
      2. Mutates state: Removes `root` from `servers`.
      3. Returns `{ url: null, mode: "none", error: "preview server did not bind a TCP port" }`.
   6. Returns `{ url: `http://127.0.0.1:${addr.port}/`, mode: "embedded" }`.
   **On failure** (`error (err)`):
      1. **If** `entry.server`:
         1. Awaits `entry.server.close().catch(() => undefined)`.
      2. Mutates state: Removes `root` from `servers`.
      3. Returns `{ url: null, mode: "none", error: err instanceof Error ? err.message : String(err) }`.

<details>
<summary>Details & Provenance (`preview.ts:L815-L886`, status: explained)</summary>

- Raw return type: `Promise<PreviewInfo>`
- Source span: `packages/studio/src/preview.ts:815-886` (offsets `32266..35061`, hash `4267b02071c1`)

</details>

### `ensurePreview` (exported function)

- **Author intent (jsdoc):** Lazily start an embedded Vite/React preview server for `root`, or return `{ url: null, mode: "none" }`.
- **Inputs:** `root: string`, `components?: ComponentIndex`, `allowedOrigins: readonly string[]`
- **Contract (declared/inferred):** Returns `Promise<PreviewInfo>`

**Execution sequence:**
1. **If** `!hasReactOwner(root) || !hasRunnableComponents(root, components)`:
   1. Returns result of: Calls `Promise.resolve({ url: null, mode: "none" })`.
2. Stores as `existing`: Calls `servers.get(root)`.
3. **If** `existing`:
   1. Sets `added` to `false`.
   2. **Loops (for-of)** over `const origin of allowedOrigins`:
      1. **If** `!existing.allowedOrigins.has(origin)`:
         1. Calls `existing.allowedOrigins.add(origin)`.
         2. Mutates state: added = true.
   3. **If** `added && existing.server`:
      1. Sets `graph` to `existing.server.environments?.client?.moduleGraph ?? existing.server.moduleGraph`.
      2. Stores as `mod`: Calls `graph?.getModuleById(`\0${VIRTUAL_ENTRY}`)`.
      3. **If** `mod`:
         1. Calls `graph?.invalidateModule(mod, undefined, Date.now(), true)`.
   4. Returns `existing.ready`.
4. Sets `entry` to `{ ready: Promise.resolve({ url: null, mode: "none" }), allowedOrigins: new Set(allo…`.
5. Mutates state: entry.ready = startEmbeddedPreview(root, entry).
6. Mutates state: Stores `root` → `entry` in `servers`.
7. Returns `entry.ready`.

<details>
<summary>Details & Provenance (`preview.ts:L889-L914`, status: explained)</summary>

- Raw return type: `Promise<PreviewInfo>`
- Source span: `packages/studio/src/preview.ts:889-914` (offsets `35174..36241`, hash `2464d4f0393d`)

</details>

### `closePreview` (exported function)

- **Author intent (jsdoc):** Shut down the embedded preview Vite server for `root`, if one was started.
- **Inputs:** `root: string`
- **Contract (declared/inferred):** Asynchronously returns `Promise<void>`

**Execution sequence:**
1. Mutates state: Removes `root` from `tokensCache`.
2. Stores as `entry`: Calls `servers.get(root)`.
3. **If** `!entry`:
   1. Returns `void`.
4. Mutates state: Removes `root` from `servers`.
5. Awaits `entry.ready.catch(() => undefined)`.
6. **If** `entry.server`:
   1. Awaits `entry.server.close().catch(() => undefined)`.

<details>
<summary>Details & Provenance (`preview.ts:L917-L924`, status: explained)</summary>

- Raw return type: `Promise<void>`
- Source span: `packages/studio/src/preview.ts:917-924` (offsets `36325..36616`, hash `02b0b3691978`)

</details>
