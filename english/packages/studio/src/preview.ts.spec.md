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

Sets the value to `headers?.[name]`, then returns `Array.isArray(value) ? value[0] : value`.

*Source: [preview.ts:90–93](../../../../packages/studio/src/preview.ts#L90-L93)*

### `isAllowedOrigin(origin, allowedOrigins)`

*Takes `origin` (`string | undefined`) and `allowedOrigins` (`Set<string>`); returns `boolean`.*

Returns false when the origin is missing, otherwise returns whether the allowed origins' size exceeds `0 ? allowedOrigins.has(origin) : LOCAL_ORIGIN_RE.test(origin)`.

*Source: [preview.ts:95–98](../../../../packages/studio/src/preview.ts#L95-L98)*

### `siblingMetaFile(root, relFile)`

*Takes `root` (`string`) and `relFile` (`string`); returns `string | null`.*

- Returns nothing (`null`) if the direction file is missing or `relFile.includes("\0")` or `relFile.includes("\\")`.
- Sets the real root to nothing (`undefined`).
- Tries to updates the real root to `fs.realpathSync(root)`; if that fails, returns nothing (`null`).
- Calls `relFile.replace(/^\/+/, "")`.
- Calls `clean.replace(/\.[jt]sx?$/, "")`.
- Walks through each ext in `[".meta.tsx", ".meta.ts"]`:
  - Calls `path.resolve(realRoot, `${stem}${ext}`)`.
  - When the resolved starts with realRoot + path.sep:
    - When `fs.existsSync(resolved)`:
      - Tries the following:
        - Calls `fs.realpathSync(resolved)`.
        - If the real candidate does not start with realRoot + path.sep, skips to the next iteration.
        - Delegates to `path.relative(realRoot, realCandidate).split(path.sep).join("/")`.
        On failure:
          - Skips to the next iteration.
- Returns nothing (`null`).

*Source: [preview.ts:100–123](../../../../packages/studio/src/preview.ts#L100-L123)*

### `hasRunnableComponents(root, components?)`

*Takes `root` (`string`) and optional `components` (`ComponentIndex`); returns `boolean`.*

Returns false if `!components?.components.length`, then delegates to `components.components.some((c) => /\.[jt]sx$/.test(c.source.file) && fs.existsSync(path…`.

*Source: [preview.ts:138–141](../../../../packages/studio/src/preview.ts#L138-L141)*

### `configuredTokenPaths(root)`

*Takes `root` (`string`); returns `string[]`.*

- Calls `path.join(root, "vibestack.json")`.
- Returns an empty list if `!fs.existsSync(configFile)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(configFile, "utf8"))`.
  - Returns an empty list if the raw is missing or the raw is not an object.
  - Sets the record to the raw.
  - Sets the found to an empty list.
  - If the record's tokens is a string, appends `path.resolve(root, record.tokens)` to the found.
  - When `record.design` and the record's design is an object:
    - Sets the design to the record's design.
    - If the design's tokens is a string, appends `path.resolve(root, design.tokens)` to the found.
  - Returns the found.
  On failure:
    - Returns an empty list.

*Source: [preview.ts:143–160](../../../../packages/studio/src/preview.ts#L143-L160)*

### `findProjectTokensFile(root)`

*Takes `root` (`string`); returns `string | undefined`.*

Sets the candidates to `[ ...configuredTokenPaths(root), path.join(root, "tokens.json"), path.join(root, "p…`, then finds the entry in the candidates where `fs.existsSync(file)`.

*Source: [preview.ts:162–170](../../../../packages/studio/src/preview.ts#L162-L170)*

### `readProjectTokensCached(root)`

*Takes `root` (`string`); returns `CachedTokens | undefined`.*

- Looks up the root in the tokens cache.
- Sets the token file to the cached's file when the cached exists and `fs.existsSync(cached.file)`, otherwise `findProjectTokensFile(root)`.
- When the token file is missing:
  - Removes the root from the tokens cache.
  - Returns nothing (`undefined`).
- Calls `fs.statSync(tokenFile, { throwIfNoEntry: false })`.
- When `!stat?.isFile()`:
  - Removes the root from the tokens cache.
  - Returns nothing (`undefined`).
- Returns the cached if the cached exists and the cached's file is the token file and the cached's mtime milliseconds is the stat's mtime milliseconds and the cached's size is the stat's size.
- Tries the following:
  - Calls `parseTokens(JSON.parse(fs.readFileSync(tokenFile, "utf8")))`.
  - Sets the entry to `{ file: tokenFile, mtimeMs: stat.mtimeMs, size: stat.size, tokens, tokensCssText: t…`.
  - Saves the root in the tokens cache.
  - Returns the entry.
  On failure:
    - Returns nothing (`undefined`).

*Source: [preview.ts:183–213](../../../../packages/studio/src/preview.ts#L183-L213)*

### `ownerDirsFor(root)`

*Takes `root` (`string`); returns `string[]`.*

- Sets the dirs to whether `new Set<string>()`.
- Walks through each group in `["apps", "packages"]`:
  - Calls `path.join(root, group)`.
  - When `fs.existsSync(dir)`:
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
        - If `entry.isDirectory()`, calls `dirs.add(path.join(dir, entry.name))`.
      On failure: handles it with ``.
- Tries the following:
  - Walks through each direction in `Object.values(loadConfig(root).spec.owners)`:
    - Calls `path.join(root, rel)`.
    - If `fs.existsSync(full)`, adds the full to the dirs.
  On failure: handles it with ``.
- Returns `[...dirs]`.

*Source: [preview.ts:215–233](../../../../packages/studio/src/preview.ts#L215-L233)*

### `readStudioConfig(root)`

Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}

*Takes `root` (`string`); returns `StudioOverrides`.*

- Sets the read file JSON to `(file: string): unknown => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, …`.
- Sets the pick to `(raw: unknown): StudioOverrides | undefined => { if (!raw || typeof raw !== "object…`.
- Tries the following:
  - Calls `pick(readFileJson(path.join(root, "vibestack.json")))`.
  - Returns the from vs if the from vs exists.
  On failure: handles it with ``.
- Tries the following:
  - Calls `readFileJson(path.join(root, "package.json"))`.
  - Calls `pick(pkg?.vibestack)`.
  - Returns the from package if the from package exists.
  On failure: handles it with ``.
- Returns an empty object.

*Source: [preview.ts:243–267](../../../../packages/studio/src/preview.ts#L243-L267)*

### `hasReactOwner(root)`

Whether `root` should expose React/UI Components and embedded preview in Studio. @throws {never}

*Takes `root` (`string`); returns `boolean`.*

- Calls `readStudioConfig(root)` (Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}).
- Returns false if the studio's components is false.
- Returns true if the studio's components is true.
- Tries the following:
  - Calls `loadConfig(root)`.
  - Calls `Object.values(config.spec.ownerConfigs)`.
  - If the owners is non-empty, delegates to `owners.some((owner) => (owner.lang === "vibelang" || owner.lang === "ts" || owner.targe…`.
  - Returns false if the config's root owner faces react is false.
  - Sets the is ts like to whether the config's root owner language is "vibelang" or the config's root owner language is "ts" or `config.ro…`.
  - Returns false if the is ts like is missing.
  - Returns false when `!fs.existsSync(path.join(root, "package.json"))` and `detectOwnerLang(root)` is not undefined, otherwise returns true.
  On failure:
    - Returns whether `fs.existsSync(path.join(root, "package.json"))` or `detectOwnerLang(root)` is undefined.

*Source: [preview.ts:270–294](../../../../packages/studio/src/preview.ts#L270-L294)*

### `searchDirs(root, studioRoot)`

*Takes `root` (`string`) and `studioRoot` (`string`); returns `string[]`.*

Calls `ownerDirsFor(root)`, calls `path.resolve(studioRoot, "..", "..")`, and returns `[...new Set([root, ...workspaceChildren, studioRoot, repoRoot])]`.

*Source: [preview.ts:296–300](../../../../packages/studio/src/preview.ts#L296-L300)*

### `esmEntryFromExports(exp)`

*Takes `exp`; returns `string | undefined`.*

- Returns the exp if the exp is a string.
- Returns nothing (`undefined`) if the exp is missing or the exp is not an object.
- Sets the record to the exp.
- If `"." in record`, delegates to `esmEntryFromExports(record["."])`.
- Walks through each key in `["import", "node", "default"]`:
  - When `key in record`:
    - Calls `esmEntryFromExports(record[key])`.
    - Returns the found if the found exists.
- Returns nothing (`undefined`).

*Source: [preview.ts:302–314](../../../../packages/studio/src/preview.ts#L302-L314)*

### `resolvePackageFromDir(dir, specifier)`

*Takes `dir` (`string`) and `specifier` (`string`); returns `string | undefined`.*

- Calls `path.join(dir, "package.json")`.
- When `fs.existsSync(pkgJson)`:
  - Tries to delegates to `createRequire(pkgJson).resolve(specifier)`; if that fails, handles it with ``.
- Calls `path.join(dir, "node_modules", ...specifier.split("/"))`.
- Calls `path.join(depDir, "package.json")`.
- Returns nothing (`undefined`) if `!fs.existsSync(depPkgFile)`.
- Tries the following:
  - Calls `JSON.parse(fs.readFileSync(depPkgFile, "utf8"))`.
  - Sets the entry to whether `esmEntryFromExports(depPkg.exports) ?? (typeof depPkg.module` is `"string" ? depPkg.…`.
  - Calls `path.resolve(depDir, entry)`.
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [preview.ts:316–339](../../../../packages/studio/src/preview.ts#L316-L339)*

### `loadFromDirs(dirs, specifier)`

*Takes `dirs` (`string[]`) and `specifier` (`string`); asynchronously returns `Promise<unknown>`.*

- Walks through each directory in the dirs:
  - Calls `resolvePackageFromDir(dir, specifier)`.
  - When the resolved exists:
    - Tries to delegates to `import(pathToFileURL(resolved).href)`; if that fails, skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [preview.ts:341–352](../../../../packages/studio/src/preview.ts#L341-L352)*

### `extractCreateServer(mod)`

*Takes `mod`; returns `CreateViteServer | undefined`.*

- When the mod exists and the mod is an object and `"createServer" in mod`:
  - Sets the function to `(mod as { createServer: unknown }).createServer`.
  - Returns the function if the function is a function.
- Returns nothing (`undefined`).

*Source: [preview.ts:354–360](../../../../packages/studio/src/preview.ts#L354-L360)*

### `extractPluginFactory(mod)`

*Takes `mod`; returns `PluginFactory | undefined`.*

- Returns the mod if the mod is a function.
- When the mod exists and the mod is an object and `"default" in mod`:
  - Sets the def to `(mod as { default: unknown }).default`.
  - Returns the def if the def is a function.
  - When the def exists and the def is an object and `"default" in def`:
    - Sets the inner to `(def as { default: unknown }).default`.
    - Returns the inner if the inner is a function.
- Returns nothing (`undefined`).

*Source: [preview.ts:362–373](../../../../packages/studio/src/preview.ts#L362-L373)*

### `resolveDepBase(dirs, dep)`

*Takes `dirs` (`string[]`) and `dep` (`string`); returns `string | undefined`.*

Finds the entry in the dirs where `fs.existsSync(path.join(dir, "node_modules", dep))`.

*Source: [preview.ts:375–377](../../../../packages/studio/src/preview.ts#L375-L377)*

### `loadThemeCss(root, dirs, useTailwind)`

*Takes `root` (`string`), `dirs` (`string[]`), and `useTailwind` (`boolean`); returns `string`.*

- Calls `readProjectTokensCached(root)`.
- Returns cached ? `${cached.tokensCssText}\n` : " if the use tailwind is missing.
- Calls `["src", "packages", "apps"] .filter((dir) => fs.existsSync(path.join(root, dir))) .map(…`.
- Calls `resolveDepBase(dirs, "tailwindcss")`.
- Sets the tw import to `twBase ? `@import "${path.join(twBase, "node_modules", "tailwindcss", "index.css").…`.
- Returns ``${twImport}\n${sources}\n`` if the cached is missing.
- Calls `cached.themeCssText .replace(/@import "tailwindcss"(?:\s+source\([^)]*\))?;/, twImport)…`.
- Returns ``${body}\n${cached.tokensCssText}\n``.

*Source: [preview.ts:379–397](../../../../packages/studio/src/preview.ts#L379-L397)*

### `inlinePreviewTokensCss(tokensCssText)`

*Takes `tokensCssText` (`string`); returns `string`.*

Delegates to ``${tokensCssText}html,body{background:var(--background);color:var(--foreground);}`.repl…`.

*Source: [preview.ts:399–401](../../../../packages/studio/src/preview.ts#L399-L401)*

### `previewHtml(root, reqUrl)`

*Takes `root` (`string`) and `reqUrl` (`string`); returns `string`.*

- Calls `new URL(reqUrl, "http://127.0.0.1").searchParams.get("theme")`.
- Sets the html class to `` class="${theme}"`` when the theme is "dark" or the theme is "light", otherwise "".
- Calls `readProjectTokensCached(root)`.
- Sets the inline css to `inlinePreviewTokensCss(cached.tokensCssText)` when the cached exists, otherwise "".
- Delegates to `[ "<!doctype html>", `<html lang="en"${htmlClass}>`, "<head>", ' <meta charset="utf-8" …`.

*Source: [preview.ts:403–423](../../../../packages/studio/src/preview.ts#L403-L423)*

### `previewEntryCode(allowedOrigins)`

*Takes `allowedOrigins` (`Set<string>`); returns `string`.*

Calls `JSON.stringify([...allowedOrigins])`, then returns `` import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from "re…`.

*Source: [preview.ts:425–668](../../../../packages/studio/src/preview.ts#L425-L668)*

### `previewPlugin(root, dirs, useTailwind, allowedOrigins)`

*Takes `root` (`string`), `dirs` (`string[]`), `useTailwind` (`boolean`), and `allowedOrigins` (`Set<string>`); returns `PreviewPlugin`.*

- Calls `path.join(root, "__studio_preview_theme.css")`.
- Sets the entry ID to ``\0${VIRTUAL_ENTRY}``.
- Sets the last theme css to `readProjectTokensCached(root)?.themeCssText`.
- Sets the detach watcher to nothing (`undefined`).
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates the detach watcher to nothing (`undefined`).
  - Sets the canonical to `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
  - Calls `findProjectTokensFile(root)`.
  - When the tokens file exists and `server.watcher`:
    - Calls `canonical(tokensFile)`.
    - Calls `server.watcher.add(resolvedTokens)`.
    - Sets the on token change to `(file: string) => { if (canonical(file) !== resolvedTokens) return; const next = re…`.
    - Calls `server.watcher.on("change", onTokenChange)`.
    - Calls `server.watcher.on("add", onTokenChange)`.
    - Updates the detach watcher to `() => { server.watcher?.off?.("change", onTokenChange); ser…`.
    - Calls `server.httpServer?.once?.("close", () => { detachWatcher?.(); detachWatcher = undefined…`.
  - Calls `server.middlewares.use((req, res, next) => { const addr = server.httpServer?.address();…`.
- **`closeWatcher()`** — Calls `detachWatcher?.()`, then updates the detach watcher to nothing (`undefined`).
- **`resolveId(id)`:**
  - Returns the entry ID if the ID is the virtual entry (`VIRTUAL_ENTRY`) or the ID is the entry ID.
  - Returns the theme file if the ID is the virtual theme (`VIRTUAL_THEME`) or the ID is the theme file.
  - Returns the virtual sb test (`VIRTUAL_SB_TEST`) when the ID is "storybook/test" or the ID is the virtual sb test (`VIRTUAL_SB_TEST`), otherwise returns nothing (`undefined`).
- **`load(id)`:**
  - If the ID is the entry ID, delegates to `previewEntryCode(allowedOrigins)`.
  - When the ID is the theme file:
    - Calls `findProjectTokensFile(root)`.
    - If the tokens file exists, calls `this?.addWatchFile?.(tokensFile)`.
    - Delegates to `loadThemeCss(root, dirs, useTailwind)`.
  - Returns the storybook test shim (`STORYBOOK_TEST_SHIM`) when the ID is the virtual sb test (`VIRTUAL_SB_TEST`), otherwise returns nothing (`undefined`).

*Source: [preview.ts:670–800](../../../../packages/studio/src/preview.ts#L670-L800)*

### `reactAliases(root, dirs)`

*Takes `root` (`string`) and `dirs` (`string[]`); returns `Record<string, string> | undefined`.*

Returns nothing (`undefined`) if `fs.existsSync(path.join(root, "node_modules", "react"))`, calls `resolveDepBase(dirs, "react-dom")`, and returns nothing (`undefined`) when the base is missing or `!fs.existsSync(path.join(base, "node_modules", "react"))`, otherwise returns `{ "react/jsx-dev-runtime": path.join(base, "node_modules", "react", "jsx-dev-runtime.js")…`.

*Source: [preview.ts:802–813](../../../../packages/studio/src/preview.ts#L802-L813)*

### `startEmbeddedPreview(root, entry)`

*Takes `root` (`string`) and `entry` (`PreviewEntry`); asynchronously returns `Promise<PreviewInfo>`.*

- Calls `path.resolve(import.meta.dirname, "..")`.
- Calls `searchDirs(root, studioRoot)`.
- Runs `loadFromDirs(dirs, "vite")` and `loadFromDirs(dirs, "@vitejs/plugin-react")` and `loadFromDirs(dirs, "@tailwindcss/vite")` and `loadFromDirs(dirs, "vibelang-vite")` concurrently.
- Calls `extractCreateServer(viteMod)`.
- Calls `extractPluginFactory(reactMod)`.
- When the create vite server is missing or the react plugin is missing:
  - Removes the root from the servers.
  - Returns `{ url: null, mode: "none", error: "vite or @vitejs/plugin-react could not be resolved for…`.
- Calls `extractPluginFactory(tailwindMod)`.
- Calls `extractPluginFactory(vibelangMod)`.
- Sets the plugins to `[previewPlugin(root, dirs, Boolean(tailwindPlugin), entry.allowedOrigins)]`.
- If the vibelang plugin exists, appends `vibelangPlugin()` to the plugins.
- Appends `reactPlugin()` to the plugins.
- If the tailwind plugin exists, appends `tailwindPlugin()` to the plugins.
- Sets the optimize deps include to `[ "react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-run…`.
- Walks through each dep in `["effect", "effect/Effect", "effect/Layer", "effect/Managed…`:
  - If `dirs.some((dir) => resolvePackageFromDir(dir, dep) !== undefined)`, appends the dep to the optimize deps include.
- Calls `reactAliases(root, dirs)`.
- Sets the allow to `[...new Set(dirs.filter((dir) => fs.existsSync(dir)))]`.
- Tries the following:
  - Awaits `createViteServer({ root, configFile: false, cacheDir: path.join(os.tmpdir(), "vibestack…`.
  - Updates `entry.server = server`.
  - Awaits `server.listen()`.
  - Calls `server.httpServer?.address()`.
  - When the addr is missing or the addr is a string:
    - Closes the server.
    - Removes the root from the servers.
    - Returns `{ url: null, mode: "none", error: "preview server did not bind a TCP port" }`.
  - Returns `{ url: `http://127.0.0.1:${addr.port}/`, mode: "embedded" }`.
  If `error (err)` occurs:
    - If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.
    - Removes the root from the servers.
    - Returns `{ url: null, mode: "none", error: err instanceof Error ? err.message : String(err) }`.

*Source: [preview.ts:815–886](../../../../packages/studio/src/preview.ts#L815-L886)*

### `ensurePreview(root, components?, allowedOrigins?)`

Lazily start an embedded Vite/React preview server for `root`, or return `{ url: null, mode: "none" }`.

*Takes `root` (`string`), optional `components` (`ComponentIndex`), and optional `allowedOrigins` (`readonly string[]`); returns `Promise<PreviewInfo>`.*

- If `!hasReactOwner(root)` or `!hasRunnableComponents(root, components)`, delegates to `Promise.resolve({ url: null, mode: "none" })`.
- Looks up the root in the servers.
- When the existing exists:
  - Sets the added to false.
  - Walks through each origin in the allowed origins:
    - When the existing's allowed origins does not contain the origin:
      - Calls `existing.allowedOrigins.add(origin)`.
      - Updates the added to true.
  - When the added exists and `existing.server`:
    - Sets the graph to `existing.server.environments?.client?.moduleGraph ?? existing.server.moduleGraph`.
    - Calls `graph?.getModuleById(`\0${VIRTUAL_ENTRY}`)`.
    - If the mod exists, calls `graph?.invalidateModule(mod, undefined, Date.now(), true)`.
  - Returns the existing's ready.
- Sets the entry to `{ ready: Promise.resolve({ url: null, mode: "none" }), allowedOrigins: new Set(allo…`.
- Updates `entry.ready = startEmbeddedPreview(root, entry)`.
- Saves the root in the servers.
- Returns the entry's ready.

*Source: [preview.ts:889–914](../../../../packages/studio/src/preview.ts#L889-L914)*

### `closePreview(root)`

Shut down the embedded preview Vite server for `root`, if one was started.

*Takes `root` (`string`).*

- Removes the root from the tokens cache.
- Looks up the root in the servers.
- Returns if the entry is missing.
- Removes the root from the servers.
- Awaits `entry.ready.catch(() => undefined)`.
- If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.

*Source: [preview.ts:917–924](../../../../packages/studio/src/preview.ts#L917-L924)*
