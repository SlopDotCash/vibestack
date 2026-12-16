# preview.ts

*Source: [packages/studio/src/preview.ts](../../../../packages/studio/src/preview.ts) · TypeScript · rev `519628256f65`*

## Types & Contracts

- **`PreviewInfo`** *(interface)* — `url: string | null`, `mode: "embedded" | "storybook" | "none"`, `error?: string` · [preview.ts:13–17](../../../../packages/studio/src/preview.ts#L13-L17)
- **`PreviewModuleNode`** *(interface)* — `url?: string`, `type?: string` · [preview.ts:19–22](../../../../packages/studio/src/preview.ts#L19-L22)
- **`PreviewModuleGraph`** *(interface)* — `getModuleById: PreviewModuleNode | undefined`, `invalidateModule: void` · [preview.ts:24–27](../../../../packages/studio/src/preview.ts#L24-L27)
- **`PreviewHotChannel`** *(interface)* — `send: void` · [preview.ts:29–31](../../../../packages/studio/src/preview.ts#L29-L31)
- **`PreviewServer`** *(interface)* — `httpServer?: { address(): { port: number } | string | null; once?(event: string, lis…`, `watcher?: { add(paths: string | readonly string[]): void; on(event: string, liste…`, `moduleGraph?: PreviewModuleGraph`, `ws?: PreviewHotChannel`, `environments?: { client?: { moduleGraph?: PreviewModuleGraph; hot?: PreviewHotChannel;…`, `middlewares: { use( fn: ( req: { url?: string; headers?: Record<string, string | str…`, `transformIndexHtml: Promise<string>`, `listen: Promise<unknown>`, `close: Promise<void>` · [preview.ts:33–63](../../../../packages/studio/src/preview.ts#L33-L63)
- **`PreviewPlugin`** *(interface)* — `name: string`, `enforce?: "pre" | "post"`, `configureServer?: void`, `closeWatcher?: void`, `resolveId?: string | undefined`, `load?: string | undefined` · [preview.ts:65–72](../../../../packages/studio/src/preview.ts#L65-L72)
- **`CreateViteServer`** *(type)* — (config: Record<string, unknown>) => Promise<PreviewServer> · [preview.ts:74](../../../../packages/studio/src/preview.ts#L74)
- **`PluginFactory`** *(type)* — () => unknown · [preview.ts:75](../../../../packages/studio/src/preview.ts#L75)
- **`PreviewEntry`** *(interface)* — `ready: Promise<PreviewInfo>`, `server?: PreviewServer`, `allowedOrigins: Set<string>` · [preview.ts:77–81](../../../../packages/studio/src/preview.ts#L77-L81)
- **`CachedTokens`** *(interface)* — `file: string`, `mtimeMs: number`, `size: number`, `tokens: Tokens`, `tokensCssText: string`, `themeCssText: string` · [preview.ts:172–179](../../../../packages/studio/src/preview.ts#L172-L179)
- **`StudioOverrides`** *(interface)* — readonly `dev?: string`, readonly `build?: string`, readonly `check?: string`, readonly `components?: boolean` · [preview.ts:235–240](../../../../packages/studio/src/preview.ts#L235-L240)

## Behavior

### `firstHeader(headers, name)`

*Takes `headers` (`Record<string, string | string[] | undefined> | undefined`) and `name` (`string`); returns `string | undefined`.*

Sets `value` to `headers?.[name]`, then returns `Array.isArray(value) ? value[0] : value`.

*Source: [preview.ts:90–93](../../../../packages/studio/src/preview.ts#L90-L93)*

### `isAllowedOrigin(origin, allowedOrigins)`

*Takes `origin` (`string | undefined`) and `allowedOrigins` (`Set<string>`); returns `boolean`.*

Returns `false` if `origin` is missing or false, then returns `allowedOrigins.size > 0 ? allowedOrigins.has(origin) : LOCAL_ORIGIN_RE.test(origin)`.

*Source: [preview.ts:95–98](../../../../packages/studio/src/preview.ts#L95-L98)*

### `siblingMetaFile(root, relFile)`

*Takes `root` (`string`) and `relFile` (`string`); returns `string | null`.*

- Returns `null` if `relFile` is missing or false or `relFile.includes("\0")` or `relFile.includes("\\")`.
- Sets `realRoot` to `undefined`.
- Tries to updates `realRoot = fs.realpathSync(root)`; if that fails, returns `null`.
- Calls `relFile.replace(/^\/+/, "")` (as `clean`).
- Calls `clean.replace(/\.[jt]sx?$/, "")` (as `stem`).
- **For each `ext` in `[".meta.tsx", ".meta.ts"]`:**
  - Calls `path.resolve(realRoot, `${stem}${ext}`)` (as `resolved`).
  - If `resolved` does not start with `realRoot + path.sep`, skips to the next iteration.
  - If `!fs.existsSync(resolved)`, skips to the next iteration.
  - **Tries the following:**
    - Calls `fs.realpathSync(resolved)` (as `realCandidate`).
    - If `realCandidate` does not start with `realRoot + path.sep`, skips to the next iteration.
    - Returns the result of `path.relative(realRoot, realCandidate).split(path.sep).join("/")`.
    **On failure:**
      - Skips to the next iteration.
- Returns `null`.

*Source: [preview.ts:100–123](../../../../packages/studio/src/preview.ts#L100-L123)*

### `hasRunnableComponents(root, components?)`

*Takes `root` (`string`) and optional `components` (`ComponentIndex`); returns `boolean`.*

Returns `false` if `!components?.components.length`, then returns the result of `components.components.some((c) => /\.[jt]sx$/.test(c.source.file) && fs.existsSync(path…`.

*Source: [preview.ts:138–141](../../../../packages/studio/src/preview.ts#L138-L141)*

### `configuredTokenPaths(root)`

*Takes `root` (`string`); returns `string[]`.*

- Calls `path.join(root, "vibestack.json")` (as `configFile`).
- Returns `[]` if `!fs.existsSync(configFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))` (as `raw`).
  - Returns `[]` if `raw` is missing or false or `raw` is not an object.
  - Sets `record` to `raw`.
  - Sets `found` to `[]`.
  - If `record.tokens` is a string, appends `path.resolve(root, record.tokens)` to `found`.
  - **If** `record.design` and `record.design` is an object:
    - Sets `design` to `record.design`.
    - If `design.tokens` is a string, appends `path.resolve(root, design.tokens)` to `found`.
  - Returns `found`.
  **On failure:**
    - Returns `[]`.

*Source: [preview.ts:143–160](../../../../packages/studio/src/preview.ts#L143-L160)*

### `findProjectTokensFile(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Sets `candidates` to `[ ...configuredTokenPaths(root), path.join(root, "tokens.json"), path.join(root, "p…`, then finds the matching item in `candidates` ((file) => fs.existsSync(file)).

*Source: [preview.ts:162–170](../../../../packages/studio/src/preview.ts#L162-L170)*

### `readProjectTokensCached(root)`

*Takes `root` (`string`); returns `CachedTokens | undefined`.*

- Calls `tokensCache.get(root)` (as `cached`).
- Sets `tokenFile` to `cached.file` when `cached` and `fs.existsSync(cached.file)`, otherwise `findProjectTokensFile(root)`.
- **If** `tokenFile` is missing or false:
  - Removes `root` from `tokensCache`.
  - Returns `undefined`.
- Calls `fs.statSync(tokenFile, { throwIfNoEntry: false })` (as `stat`).
- **If** `!stat?.isFile()`:
  - Removes `root` from `tokensCache`.
  - Returns `undefined`.
- Returns `cached` if `cached` and `cached.file` is `tokenFile` and `cached.mtimeMs` is `stat.mtimeMs` and `cached.size` is `stat.size`.
- **Tries the following:**
  - Calls `parseTokens(JSON.parse(fs.readFileSync(tokenFile, "utf8")))` (as `tokens`).
  - Sets `entry` to `{ file: tokenFile, mtimeMs: stat.mtimeMs, size: stat.size, tokens, tokensCssText: t…`.
  - Saves `root` in `tokensCache`.
  - Returns `entry`.
  **On failure:**
    - Returns `undefined`.

*Source: [preview.ts:183–213](../../../../packages/studio/src/preview.ts#L183-L213)*

### `ownerDirsFor(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets `dirs` to `new Set<string>()`.
- **For each `group` in `["apps", "packages"]`:**
  - Calls `path.join(root, group)` (as `dir`).
  - If `!fs.existsSync(dir)`, skips to the next iteration.
  - **Tries the following:**
    - **For each `entry` in `fs.readdirSync(dir, { withFileTypes: true })`:**
      - If `entry.isDirectory()`, calls `dirs.add(path.join(dir, entry.name))`.
    **On failure:** handles it with ``.
- **Tries the following:**
  - **For each `rel` in `Object.values(loadConfig(root).spec.owners)`:**
    - Calls `path.join(root, rel)` (as `full`).
    - If `fs.existsSync(full)`, calls `dirs.add(full)`.
  **On failure:** handles it with ``.
- Returns `[...dirs]`.

*Source: [preview.ts:215–233](../../../../packages/studio/src/preview.ts#L215-L233)*

### `readStudioConfig(root)`

Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}

*Takes `root` (`string`); returns `StudioOverrides`.*

- Sets `readFileJson` to `(file: string): unknown => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, …`.
- Sets `pick` to `(raw: unknown): StudioOverrides | undefined => { if (!raw || typeof raw !== "object…`.
- **Tries the following:**
  - Calls `pick(readFileJson(path.join(root, "vibestack.json")))` (as `fromVs`).
  - Returns `fromVs` if `fromVs`.
  **On failure:** handles it with ``.
- **Tries the following:**
  - Calls `readFileJson(path.join(root, "package.json"))` (as `pkg`).
  - Calls `pick(pkg?.vibestack)` (as `fromPkg`).
  - Returns `fromPkg` if `fromPkg`.
  **On failure:** handles it with ``.
- Returns `{}`.

*Source: [preview.ts:243–267](../../../../packages/studio/src/preview.ts#L243-L267)*

### `hasReactOwner(root)`

Whether `root` should expose React/UI Components and embedded preview in Studio. @throws {never}

*Takes `root` (`string`); returns `boolean`.*

- Calls `readStudioConfig(root)` — Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never} (as `studio`).
- Returns `false` if `studio.components` is `false`.
- Returns `true` if `studio.components` is `true`.
- **Tries the following:**
  - Calls `loadConfig(root)` (as `config`).
  - Calls `Object.values(config.spec.ownerConfigs)` (as `owners`).
  - If `owners` is non-empty, returns the result of `owners.some((owner) => (owner.lang === "vibelang" || owner.lang === "ts" || owner.targe…`.
  - Returns `false` if `config.rootOwner.faces.react` is `false`.
  - Sets `isTsLike` to `config.rootOwner.lang === "vibelang" || config.rootOwner.lang === "ts" || config.ro…`.
  - Returns `false` if `isTsLike` is missing or false.
  - Returns `false` if `!fs.existsSync(path.join(root, "package.json"))` and `detectOwnerLang(root)` is not `undefined`.
  - Returns `true`.
  **On failure:**
    - Returns `fs.existsSync(path.join(root, "package.json")) || detectOwnerLang(root) === undefined`.

*Source: [preview.ts:270–294](../../../../packages/studio/src/preview.ts#L270-L294)*

### `searchDirs(root, studioRoot)`

*Takes `root` (`string`) and `studioRoot` (`string`); returns `string[]`.*

Calls `ownerDirsFor(root)` (as `workspaceChildren`), calls `path.resolve(studioRoot, "..", "..")` (as `repoRoot`), and returns `[...new Set([root, ...workspaceChildren, studioRoot, repoRoot])]`.

*Source: [preview.ts:296–300](../../../../packages/studio/src/preview.ts#L296-L300)*

### `esmEntryFromExports(exp)`

*Takes `exp`; returns `string | undefined`.*

- Returns `exp` if `exp` is a string.
- Returns `undefined` if `exp` is missing or false or `exp` is not an object.
- Sets `record` to `exp`.
- If `"." in record`, returns the result of `esmEntryFromExports(record["."])`.
- **For each `key` in `["import", "node", "default"]`:**
  - **If** `key in record`:
    - Calls `esmEntryFromExports(record[key])` (as `found`).
    - Returns `found` if `found`.
- Returns `undefined`.

*Source: [preview.ts:302–314](../../../../packages/studio/src/preview.ts#L302-L314)*

### `resolvePackageFromDir(dir, specifier)`

*Takes `dir` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Calls `path.join(dir, "package.json")` (as `pkgJson`).
- **If** `fs.existsSync(pkgJson)`:
  - Tries to returns the result of `createRequire(pkgJson).resolve(specifier)`; if that fails, handles it with ``.
- Calls `path.join(dir, "node_modules", ...specifier.split("/"))` (as `depDir`).
- Calls `path.join(depDir, "package.json")` (as `depPkgFile`).
- Returns `undefined` if `!fs.existsSync(depPkgFile)`.
- **Tries the following:**
  - Calls `JSON.parse(fs.readFileSync(depPkgFile, "utf8"))` (as `depPkg`).
  - Sets `entry` to `esmEntryFromExports(depPkg.exports) ?? (typeof depPkg.module === "string" ? depPkg.…`.
  - Calls `path.resolve(depDir, entry)` (as `resolved`).
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
  **On failure:**
    - Returns `undefined`.

*Source: [preview.ts:316–339](../../../../packages/studio/src/preview.ts#L316-L339)*

### `loadFromDirs(dirs, specifier)`

*Takes `dirs` (`string[]`) and `specifier` (`string`); asynchronously returns `Promise<unknown>`.*

- **For each `dir` in `dirs`:**
  - Calls `resolvePackageFromDir(dir, specifier)` (as `resolved`).
  - If `resolved` is missing or false, skips to the next iteration.
  - Tries to returns the result of `import(pathToFileURL(resolved).href)`; if that fails, skips to the next iteration.
- Returns `undefined`.

*Source: [preview.ts:341–352](../../../../packages/studio/src/preview.ts#L341-L352)*

### `extractCreateServer(mod)`

*Takes `mod`; returns `CreateViteServer | undefined`.*

- **If** `mod` and `mod` is an object and `"createServer" in mod`:
  - Sets `fn` to `(mod as { createServer: unknown }).createServer`.
  - Returns `fn` if `fn` is a function.
- Returns `undefined`.

*Source: [preview.ts:354–360](../../../../packages/studio/src/preview.ts#L354-L360)*

### `extractPluginFactory(mod)`

*Takes `mod`; returns `PluginFactory | undefined`.*

- Returns `mod` if `mod` is a function.
- **If** `mod` and `mod` is an object and `"default" in mod`:
  - Sets `def` to `(mod as { default: unknown }).default`.
  - Returns `def` if `def` is a function.
  - **If** `def` and `def` is an object and `"default" in def`:
    - Sets `inner` to `(def as { default: unknown }).default`.
    - Returns `inner` if `inner` is a function.
- Returns `undefined`.

*Source: [preview.ts:362–373](../../../../packages/studio/src/preview.ts#L362-L373)*

### `resolveDepBase(dirs, dep)`

*Takes `dirs` (`string[]`) and `dep` (`string`); returns `string | undefined`.*

Finds the matching item in `dirs` ((dir) => fs.existsSync(path.join(dir, "node_modules", dep))).

*Source: [preview.ts:375–377](../../../../packages/studio/src/preview.ts#L375-L377)*

### `loadThemeCss(root, dirs, useTailwind)`

*Takes `root` (`string`), `dirs` (`string[]`), and `useTailwind` (`boolean`); returns `string`.*

- Calls `readProjectTokensCached(root)` (as `cached`).
- Returns `cached ? `${cached.tokensCssText}\n` : ""` if `useTailwind` is missing or false.
- Calls `["src", "packages", "apps"] .filter((dir) => fs.existsSync(path.join(root, dir))) .map(…` (as `sources`).
- Calls `resolveDepBase(dirs, "tailwindcss")` (as `twBase`).
- Sets `twImport` to `twBase ? `@import "${path.join(twBase, "node_modules", "tailwindcss", "index.css").…`.
- Returns ``${twImport}\n${sources}\n`` if `cached` is missing or false.
- Calls `cached.themeCssText .replace(/@import "tailwindcss"(?:\s+source\([^)]*\))?;/, twImport)…` (as `body`).
- Returns ``${body}\n${cached.tokensCssText}\n``.

*Source: [preview.ts:379–397](../../../../packages/studio/src/preview.ts#L379-L397)*

### `inlinePreviewTokensCss(tokensCssText)`

*Takes `tokensCssText` (`string`); returns `string`.*

Returns the result of ``${tokensCssText}html,body{background:var(--background);color:var(--foreground);}`.repl…`.

*Source: [preview.ts:399–401](../../../../packages/studio/src/preview.ts#L399-L401)*

### `previewHtml(root, reqUrl)`

*Takes `root` (`string`) and `reqUrl` (`string`); returns `string`.*

- Calls `new URL(reqUrl, "http://127.0.0.1").searchParams.get("theme")` (as `theme`).
- Sets `htmlClass` to `` class="${theme}"`` when `theme` is "dark" or `theme` is "light", otherwise `""`.
- Calls `readProjectTokensCached(root)` (as `cached`).
- Sets `inlineCss` to `inlinePreviewTokensCss(cached.tokensCssText)` when `cached`, otherwise `""`.
- Returns the result of `[ "<!doctype html>", `<html lang="en"${htmlClass}>`, "<head>", ' <meta charset="utf-8" …`.

*Source: [preview.ts:403–423](../../../../packages/studio/src/preview.ts#L403-L423)*

### `previewEntryCode(allowedOrigins)`

*Takes `allowedOrigins` (`Set<string>`); returns `string`.*

Calls `JSON.stringify([...allowedOrigins])` (as `originsLiteral`), then returns `` import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from "re…`.

*Source: [preview.ts:425–668](../../../../packages/studio/src/preview.ts#L425-L668)*

### `previewPlugin(root, dirs, useTailwind, allowedOrigins)`

*Takes `root` (`string`), `dirs` (`string[]`), `useTailwind` (`boolean`), and `allowedOrigins` (`Set<string>`); returns `PreviewPlugin`.*

- Calls `path.join(root, "__studio_preview_theme.css")` (as `themeFile`).
- Sets `entryId` to ``\0${VIRTUAL_ENTRY}``.
- Sets `lastThemeCss` to `readProjectTokensCached(root)?.themeCssText`.
- Sets `detachWatcher` to `undefined`.
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates `detachWatcher = undefined`.
  - Sets `canonical` to `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
  - Calls `findProjectTokensFile(root)` (as `tokensFile`).
  - **If** `tokensFile` and `server.watcher`:
    - Calls `canonical(tokensFile)` (as `resolvedTokens`).
    - Calls `server.watcher.add(resolvedTokens)`.
    - Sets `onTokenChange` to `(file: string) => { if (canonical(file) !== resolvedTokens) return; const next = re…`.
    - Calls `server.watcher.on("change", onTokenChange)`.
    - Calls `server.watcher.on("add", onTokenChange)`.
    - Updates `detachWatcher = () => { server.watcher?.off?.("change", onTokenChange); ser…`.
    - Calls `server.httpServer?.once?.("close", () => { detachWatcher?.(); detachWatcher = undefined…`.
  - Calls `server.middlewares.use((req, res, next) => { const addr = server.httpServer?.address();…`.
- **`closeWatcher()`** — Calls `detachWatcher?.()`, then updates `detachWatcher = undefined`.
- **`resolveId(id)`:**
  - Returns `entryId` if `id` is `VIRTUAL_ENTRY` or `id` is `entryId`.
  - Returns `themeFile` if `id` is `VIRTUAL_THEME` or `id` is `themeFile`.
  - Returns `VIRTUAL_SB_TEST` if `id` is "storybook/test" or `id` is `VIRTUAL_SB_TEST`.
  - Returns `undefined`.
- **`load(id)`:**
  - If `id` is `entryId`, returns the result of `previewEntryCode(allowedOrigins)`.
  - **If** `id` is `themeFile`:
    - Calls `findProjectTokensFile(root)` (as `tokensFile`).
    - If `tokensFile`, calls `this?.addWatchFile?.(tokensFile)`.
    - Returns the result of `loadThemeCss(root, dirs, useTailwind)`.
  - Returns `STORYBOOK_TEST_SHIM` if `id` is `VIRTUAL_SB_TEST`.
  - Returns `undefined`.

*Source: [preview.ts:670–800](../../../../packages/studio/src/preview.ts#L670-L800)*

### `reactAliases(root, dirs)`

*Takes `root` (`string`) and `dirs` (`string[]`); returns `Record<string, string> | undefined`.*

Returns `undefined` if `fs.existsSync(path.join(root, "node_modules", "react"))`, calls `resolveDepBase(dirs, "react-dom")` (as `base`), returns `undefined` if `base` is missing or false or `!fs.existsSync(path.join(base, "node_modules", "react"))`, and returns `{ "react/jsx-dev-runtime": path.join(base, "node_modules", "react", "jsx-dev-runtime.js")…`.

*Source: [preview.ts:802–813](../../../../packages/studio/src/preview.ts#L802-L813)*

### `startEmbeddedPreview(root, entry)`

*Takes `root` (`string`) and `entry` (`PreviewEntry`); asynchronously returns `Promise<PreviewInfo>`.*

- Calls `path.resolve(import.meta.dirname, "..")` (as `studioRoot`).
- Calls `searchDirs(root, studioRoot)` (as `dirs`).
- Runs `loadFromDirs(dirs, "vite")` and `loadFromDirs(dirs, "@vitejs/plugin-react")` and `loadFromDirs(dirs, "@tailwindcss/vite")` and `loadFromDirs(dirs, "vibelang-vite")` concurrently (as `[viteMod, reactMod, tailwindMod, vibela…`).
- Calls `extractCreateServer(viteMod)` (as `createViteServer`).
- Calls `extractPluginFactory(reactMod)` (as `reactPlugin`).
- **If** `createViteServer` is missing or false or `reactPlugin` is missing or false:
  - Removes `root` from `servers`.
  - Returns `{ url: null, mode: "none", error: "vite or @vitejs/plugin-react could not be resolved for…`.
- Calls `extractPluginFactory(tailwindMod)` (as `tailwindPlugin`).
- Calls `extractPluginFactory(vibelangMod)` (as `vibelangPlugin`).
- Sets `plugins` to `[previewPlugin(root, dirs, Boolean(tailwindPlugin), entry.allowedOrigins)]`.
- If `vibelangPlugin`, appends `vibelangPlugin()` to `plugins`.
- Appends `reactPlugin()` to `plugins`.
- If `tailwindPlugin`, appends `tailwindPlugin()` to `plugins`.
- Sets `optimizeDepsInclude` to `[ "react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-run…`.
- **For each `dep` in `["effect", "effect/Effect", "effect/Layer", "effect/Managed…`:**
  - If `dirs.some((dir) => resolvePackageFromDir(dir, dep) !== undefined)`, appends `dep` to `optimizeDepsInclude`.
- Calls `reactAliases(root, dirs)` (as `alias`).
- Sets `allow` to `[...new Set(dirs.filter((dir) => fs.existsSync(dir)))]`.
- **Tries the following:**
  - Awaits `createViteServer({ root, configFile: false, cacheDir: path.join(os.tmpdir(), "vibestack…` (as `server`).
  - Updates `entry.server = server`.
  - Awaits `server.listen()`.
  - Calls `server.httpServer?.address()` (as `addr`).
  - **If** `addr` is missing or false or `addr` is a string:
    - Closes `server`.
    - Removes `root` from `servers`.
    - Returns `{ url: null, mode: "none", error: "preview server did not bind a TCP port" }`.
  - Returns `{ url: `http://127.0.0.1:${addr.port}/`, mode: "embedded" }`.
  **If `error (err)` occurs:**
    - If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.
    - Removes `root` from `servers`.
    - Returns `{ url: null, mode: "none", error: err instanceof Error ? err.message : String(err) }`.

*Source: [preview.ts:815–886](../../../../packages/studio/src/preview.ts#L815-L886)*

### `ensurePreview(root, components?, allowedOrigins?)`

Lazily start an embedded Vite/React preview server for `root`, or return `{ url: null, mode: "none" }`.

*Takes `root` (`string`), optional `components` (`ComponentIndex`), and optional `allowedOrigins` (`readonly string[]`); returns `Promise<PreviewInfo>`.*

- If `!hasReactOwner(root)` or `!hasRunnableComponents(root, components)`, returns the result of `Promise.resolve({ url: null, mode: "none" })`.
- Calls `servers.get(root)` (as `existing`).
- **If** `existing`:
  - Sets `added` to `false`.
  - **For each `origin` in `allowedOrigins`:**
    - **If** `existing.allowedOrigins` does not contain `origin`:
      - Calls `existing.allowedOrigins.add(origin)`.
      - Updates `added = true`.
  - **If** `added` and `existing.server`:
    - Sets `graph` to `existing.server.environments?.client?.moduleGraph ?? existing.server.moduleGraph`.
    - Calls `graph?.getModuleById(`\0${VIRTUAL_ENTRY}`)` (as `mod`).
    - If `mod`, calls `graph?.invalidateModule(mod, undefined, Date.now(), true)`.
  - Returns `existing.ready`.
- Sets `entry` to `{ ready: Promise.resolve({ url: null, mode: "none" }), allowedOrigins: new Set(allo…`.
- Updates `entry.ready = startEmbeddedPreview(root, entry)`.
- Saves `root` in `servers`.
- Returns `entry.ready`.

*Source: [preview.ts:889–914](../../../../packages/studio/src/preview.ts#L889-L914)*

### `closePreview(root)`

Shut down the embedded preview Vite server for `root`, if one was started.

*Takes `root` (`string`).*

- Removes `root` from `tokensCache`.
- Calls `servers.get(root)` (as `entry`).
- Returns if `entry` is missing or false.
- Removes `root` from `servers`.
- Awaits `entry.ready.catch(() => undefined)`.
- If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.

*Source: [preview.ts:917–924](../../../../packages/studio/src/preview.ts#L917-L924)*
