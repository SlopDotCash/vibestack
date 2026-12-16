# preview.ts

*Source: [packages/studio/src/preview.ts](../../../../packages/studio/src/preview.ts) · TypeScript · rev `519628256f65`*

## Overview

```mermaid
flowchart LR
    hasReactOwner["hasReactOwner"]
    readStudioConfig["readStudioConfig"]
    searchDirs["searchDirs"]
    ownerDirsFor["ownerDirsFor"]
    loadFromDirs["loadFromDirs"]
    resolvePackageFromDir["resolvePackageFromDir"]
    loadThemeCss["loadThemeCss"]
    readProjectTokensCached["readProjectTokensCached"]
    resolveDepBase["resolveDepBase"]
    previewHtml["previewHtml"]
    previewPlugin["previewPlugin"]
    findProjectTokensFile["findProjectTokensFile"]
    inlinePreviewTokensCss["inlinePreviewTokensCss"]
    previewEntryCode["previewEntryCode"]
    reactAliases["reactAliases"]
    startEmbeddedPreview["startEmbeddedPreview"]
    extractCreateServer["extractCreateServer"]
    extractPluginFactory["extractPluginFactory"]
    ensurePreview["ensurePreview"]
    hasReactOwner --> readStudioConfig
    searchDirs --> ownerDirsFor
    loadFromDirs --> resolvePackageFromDir
    loadThemeCss --> readProjectTokensCached
    loadThemeCss --> resolveDepBase
    previewHtml --> readProjectTokensCached
    previewPlugin --> findProjectTokensFile
    previewPlugin --> readProjectTokensCached
    previewPlugin --> inlinePreviewTokensCss
    previewPlugin --> previewEntryCode
    previewPlugin --> loadThemeCss
    reactAliases --> resolveDepBase
    startEmbeddedPreview --> searchDirs
    startEmbeddedPreview --> extractCreateServer
    startEmbeddedPreview --> extractPluginFactory
    startEmbeddedPreview --> reactAliases
    ensurePreview --> startEmbeddedPreview
```

## Data Shapes & Contracts

### `PreviewInfo` *(Data Shape)* · [preview.ts:13–17](../../../../packages/studio/src/preview.ts#L13-L17)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text or none | required |
| **mode** | "embedded", "storybook", or "none" | required |
| **error** | text | optional |

### `PreviewModuleNode` *(Data Shape)* · [preview.ts:19–22](../../../../packages/studio/src/preview.ts#L19-L22)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **url** | text | optional |
| **type** | text | optional |

### `PreviewModuleGraph` *(Data Shape)* · [preview.ts:24–27](../../../../packages/studio/src/preview.ts#L24-L27)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **getModuleById** | optional `PreviewModuleNode` | required |
| **invalidateModule** | nothing | required |

### `PreviewHotChannel` *(Data Shape)* · [preview.ts:29–31](../../../../packages/studio/src/preview.ts#L29-L31)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **send** | nothing | required |

### `PreviewServer` *(Data Shape)* · [preview.ts:33–63](../../../../packages/studio/src/preview.ts#L33-L63)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **httpServer** | `{ address(): { port: number } \| string \| null; once?(event: string, lis…` | optional |
| **watcher** | `{ add(paths: string \| readonly string[]): void; on(event: string, liste…` | optional |
| **moduleGraph** | `PreviewModuleGraph` | optional |
| **ws** | `PreviewHotChannel` | optional |
| **environments** | `{ client?: { moduleGraph?: PreviewModuleGraph; hot?: PreviewHotChannel;…` | optional |
| **middlewares** | `{ use( fn: ( req: { url?: string; headers?: Record<string, string \| str…` | required |
| **transformIndexHtml** | async text | required |
| **listen** | async any value | required |
| **close** | async completion | required |

### `PreviewPlugin` *(Data Shape)* · [preview.ts:65–72](../../../../packages/studio/src/preview.ts#L65-L72)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required |
| **enforce** | "pre" or "post" | optional |
| **configureServer** | nothing | optional |
| **closeWatcher** | nothing | optional |
| **resolveId** | optional text | optional |
| **load** | optional text | optional |

### `PreviewEntry` *(Data Shape)* · [preview.ts:77–81](../../../../packages/studio/src/preview.ts#L77-L81)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **ready** | async `PreviewInfo` | required |
| **server** | `PreviewServer` | optional |
| **allowedOrigins** | set of text | required |

### `CachedTokens` *(Data Shape)* · [preview.ts:172–179](../../../../packages/studio/src/preview.ts#L172-L179)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **file** | text | required |
| **mtimeMs** | number | required |
| **size** | number | required |
| **tokens** | `Tokens` | required |
| **tokensCssText** | text | required |
| **themeCssText** | text | required |

### `StudioOverrides` *(Data Shape)* · [preview.ts:235–240](../../../../packages/studio/src/preview.ts#L235-L240)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **dev** | text | optional, read-only |
| **build** | text | optional, read-only |
| **check** | text | optional, read-only |
| **components** | yes/no flag | optional, read-only |

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`CreateViteServer`** | type | function returning async `PreviewServer` | [preview.ts:74](../../../../packages/studio/src/preview.ts#L74) |
| **`PluginFactory`** | type | function returning any value | [preview.ts:75](../../../../packages/studio/src/preview.ts#L75) |

## Behavior

### `firstHeader(headers, name)`

*Takes `headers` (`Record<string, string` or list of text or `undefined>`) and `name` (text); returns optional text.*

Sets the value to `headers?.[name]`, then returns `Array.isArray(value) ? value[0] : value`.

*Source: [preview.ts:90–93](../../../../packages/studio/src/preview.ts#L90-L93)*

### `isAllowedOrigin(origin, allowedOrigins)`

*Takes `origin` (optional text) and `allowedOrigins` (set of text); returns yes/no flag.*

Returns false when the origin is missing, otherwise returns whether the allowed origins' size exceeds `0 ? allowedOrigins.has(origin) : LOCAL_ORIGIN_RE.test(origin)`.

*Source: [preview.ts:95–98](../../../../packages/studio/src/preview.ts#L95-L98)*

### `siblingMetaFile(root, relFile)`

*Takes `root` (text) and `relFile` (text); returns text or none.*

```mermaid
flowchart TD
    s1(["siblingMetaFile"])
    s2{"the direction file is missing or relFile.in…?"}
    s1 --> s2
    s3["Return null"]
    s2 -- "Yes" --> s3
    s4["Set real root"]
    s2 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6["relFile.replace(/^\/+/, )"]
    s5 --> s6
    s7["clean.replace(/\.[jt]sx?$/, )"]
    s6 --> s7
    s8["For each ext in [.meta.tsx, .meta.ts]"]
    s7 --> s8
    s9(["Return null"])
    s8 --> s9
```

- Returns nothing (`null`) if the direction file is missing or `relFile.includes("\0")` or `relFile.includes("\\")`.
- Sets the real root to nothing (`undefined`).
- Tries to updates the real root to `fs.realpathSync(root)`; if that fails, returns nothing (`null`).
- Calls `relFile.replace(/^\/+/, "")`.
- Calls `clean.replace(/\.[jt]sx?$/, "")`.
- Walks through each ext in `[".meta.tsx", ".meta.ts"]`:
  - Resolves path from `realRoot` / ``${stem}${ext}``.
  - When the resolved starts with realRoot + path.sep:
    - When `fs.existsSync(resolved)`:
      - Tries the following:
        - Calls `fs.realpathSync(resolved)`.
        - If the real candidate does not start with realRoot + path.sep, skips to the next iteration.
        - Joins `path.relative(realRoot, realCandidate).split(path.sep)` with "/".
        On failure:
          - Skips to the next iteration.
- Returns nothing (`null`).

*Source: [preview.ts:100–123](../../../../packages/studio/src/preview.ts#L100-L123)*

### `hasRunnableComponents(root, components?)`

*Takes `root` (text) and optional `components` (`ComponentIndex`); returns yes/no flag.*

Returns false if `!components?.components.length`, then checks whether any item in the components' components satisfies `/\.[jt]sx$/.test(c.source.file)` and `fs.existsSync(pat…`.

*Source: [preview.ts:138–141](../../../../packages/studio/src/preview.ts#L138-L141)*

### `configuredTokenPaths(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["configuredTokenPaths"])
    s2["Builds path from root / vibestack.json"]
    s1 --> s2
    s3{"!fs.existsSync(configFile)?"}
    s2 --> s3
    s4["Return []"]
    s3 -- "Yes" --> s4
    s5["Protected scope + error handlers"]
    s3 --> s5
```

- Builds a temporary path alongside the destination.
- Returns an empty list if `!fs.existsSync(configFile)`.
- Tries the following:
  - Parses `fs.readFileSync(configFile, "utf8")` as JSON.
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

*Takes `root` (text); returns optional text.*

Sets the candidates to `[ ...configuredTokenPaths(root), path.join(root, "tokens.json"), path.join(root, "p…`, then finds the entry in the candidates where `fs.existsSync(file)`.

*Source: [preview.ts:162–170](../../../../packages/studio/src/preview.ts#L162-L170)*

### `readProjectTokensCached(root)`

*Takes `root` (text); returns optional `CachedTokens`.*

```mermaid
flowchart TD
    s1(["readProjectTokensCached"])
    s2["tokensCache.get(root)"]
    s1 --> s2
    s3["Set token file"]
    s2 --> s3
    s4{"the token file is missing?"}
    s3 --> s4
    s5["Removes root from tokensCache"]
    s4 -- "Yes" --> s5
    s6["fs.statSync(tokenFile, { throwIfNoEntry: fals…"]
    s4 --> s6
    s7{"!stat?.isFile()?"}
    s6 --> s7
    s8["Removes root from tokensCache"]
    s7 -- "Yes" --> s8
    s9{"the cached exists and the cached's file is …?"}
    s7 --> s9
    s10["Return cached"]
    s9 -- "Yes" --> s10
    s11["Protected scope + error handlers"]
    s9 --> s11
```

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
  - Sets the entry to an object containing `file`, `mtimeMs`, `size`, and `tokens`.
  - Saves the root in the tokens cache.
  - Returns the entry.
  On failure:
    - Returns nothing (`undefined`).

*Source: [preview.ts:183–213](../../../../packages/studio/src/preview.ts#L183-L213)*

### `ownerDirsFor(root)`

*Takes `root` (text); returns list of text.*

```mermaid
flowchart TD
    s1(["ownerDirsFor"])
    s2["Set dirs"]
    s1 --> s2
    s3["For each group in [apps, packages]"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5(["Return [...dirs]"])
    s4 --> s5
```

- Sets the dirs to `new Set<string>()`.
- Walks through each group in `["apps", "packages"]`:
  - Builds a temporary path alongside the destination.
  - When `fs.existsSync(dir)`:
    - Tries the following:
      - Walks through each entry in `fs.readdirSync(dir, { withFileTypes: true })`:
        - If `entry.isDirectory()`, calls `dirs.add(path.join(dir, entry.name))`.
      On failure: handles it with ``.
- Tries the following:
  - Walks through each direction in `Object.values(loadConfig(root).spec.owners)`:
    - Builds a temporary path alongside the destination.
    - If `fs.existsSync(full)`, adds the full to the dirs.
  On failure: handles it with ``.
- Returns `[...dirs]`.

*Source: [preview.ts:215–233](../../../../packages/studio/src/preview.ts#L215-L233)*

### `readStudioConfig(root)`

Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}

*Takes `root` (text); returns `StudioOverrides`.*

```mermaid
flowchart TD
    s1(["readStudioConfig"])
    s2["Set readFileJson(file)"]
    s1 --> s2
    s3["Set pick(raw)"]
    s2 --> s3
    s4["Protected scope + error handlers"]
    s3 --> s4
    s5["Protected scope + error handlers"]
    s4 --> s5
    s6(["Return {}"])
    s5 --> s6
```

- Helper **`readFileJson(file)`** — Returns `fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined`.
- Helper **`pick(raw)`:**
  - Returns nothing (`undefined`) if the raw is missing or the raw is not an object or the raw is an array.
  - Sets the studio to `(raw as Record<string, unknown>).studio`.
  - Returns nothing (`undefined`) if the studio is missing or the studio is not an object or the studio is an array.
  - Sets the rec to the studio.
  - Sets the out to an empty object.
  - Walks through each key in `["dev", "build", "check"] as const`:
    - If `typeof rec[key]` is "string" and `rec[key].trim()`, updates `out[key] = rec[key].trim()`.
  - If the rec's components is a boolean, updates `out.components = rec.components`.
  - Returns the out.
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

*Takes `root` (text); returns yes/no flag.*

```mermaid
flowchart TD
    s1(["hasReactOwner"])
    s2["readStudioConfig(root)"]
    s1 --> s2
    s3{"the studio's components is false?"}
    s2 --> s3
    s4["Return false"]
    s3 -- "Yes" --> s4
    s5{"the studio's components is true?"}
    s3 --> s5
    s6["Return true"]
    s5 -- "Yes" --> s6
    s7["Protected scope + error handlers"]
    s5 --> s7
```

- Calls `readStudioConfig(root)` (Read `vibestack.json#studio` (or `package.json#vibestack.studio`) overrides. @throws {never}).
- Returns false if the studio's components is false.
- Returns true if the studio's components is true.
- Tries the following:
  - Calls `loadConfig(root)`.
  - Lists the values of `config.spec.ownerConfigs`.
  - If the owners is non-empty, checks whether any item in the owners satisfies `(owner.lang === "vibelang" || owner.lang === "ts…`.
  - Returns false if the config's root owner faces react is false.
  - Sets the is ts like to whether the config's root owner language is "vibelang" or the config's root owner language is "ts" or `config.ro…`.
  - Returns false if the is ts like is missing.
  - Returns false when `!fs.existsSync(path.join(root, "package.json"))` and `detectOwnerLang(root)` is not undefined, otherwise returns true.
  On failure:
    - Returns whether `fs.existsSync(path.join(root, "package.json"))` or `detectOwnerLang(root)` is undefined.

*Source: [preview.ts:270–294](../../../../packages/studio/src/preview.ts#L270-L294)*

### `searchDirs(root, studioRoot)`

*Takes `root` (text) and `studioRoot` (text); returns list of text.*

Calls `ownerDirsFor(root)`, resolves path from `studioRoot` / `".."` / `".."`, and returns `[...new Set([root, ...workspaceChildren, studioRoot, repoRoot])]`.

*Source: [preview.ts:296–300](../../../../packages/studio/src/preview.ts#L296-L300)*

### `esmEntryFromExports(exp)`

*Takes `exp`; returns optional text.*

```mermaid
flowchart TD
    s1(["esmEntryFromExports"])
    s2{"the exp is a string?"}
    s1 --> s2
    s3["Return exp"]
    s2 -- "Yes" --> s3
    s4{"the exp is missing or the exp is not an obj…?"}
    s2 --> s4
    s5["Return undefined"]
    s4 -- "Yes" --> s5
    s6["Set record"]
    s4 --> s6
    s7{". in record?"}
    s6 --> s7
    s8["esmEntryFromExports(record[.])"]
    s7 -- "Yes" --> s8
    s9["For each key in [import, node, default]"]
    s7 --> s9
    s10(["Return undefined"])
    s9 --> s10
```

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

*Takes `dir` (text) and `specifier` (text); returns optional text.*

```mermaid
flowchart TD
    s1(["resolvePackageFromDir"])
    s2["Builds path from dir / package.json"]
    s1 --> s2
    s3{"fs.existsSync(pkgJson)?"}
    s2 --> s3
    s4["Handle branch"]
    s3 -- "Yes" --> s4
    s5["Builds path from dir / node_modules / ...spec…"]
    s3 --> s5
    s6["Builds path from depDir / package.json"]
    s5 --> s6
    s7{"!fs.existsSync(depPkgFile)?"}
    s6 --> s7
    s8["Return undefined"]
    s7 -- "Yes" --> s8
    s9["Protected scope + error handlers"]
    s7 --> s9
```

- Builds a temporary path alongside the destination.
- When `fs.existsSync(pkgJson)`:
  - Tries to delegates to `createRequire(pkgJson).resolve(specifier)`; if that fails, handles it with ``.
- Builds a temporary path alongside the destination.
- Builds a temporary path alongside the destination.
- Returns nothing (`undefined`) if `!fs.existsSync(depPkgFile)`.
- Tries the following:
  - Parses `fs.readFileSync(depPkgFile, "utf8")` as JSON.
  - Sets the entry to `esmEntryFromExports(depPkg.exports)` (falling back to whether `(typeof depPkg.module` is `"string" ? depPkg.…`).
  - Resolves path from `depDir` / `entry`.
  - Returns `fs.existsSync(resolved) ? resolved : undefined`.
  On failure:
    - Returns nothing (`undefined`).

*Source: [preview.ts:316–339](../../../../packages/studio/src/preview.ts#L316-L339)*

### `loadFromDirs(dirs, specifier)`

*Takes `dirs` (list of text) and `specifier` (text); asynchronously returns any value.*

- Walks through each directory in the dirs:
  - Calls `resolvePackageFromDir(dir, specifier)`.
  - When the resolved exists:
    - Tries to delegates to `import(pathToFileURL(resolved).href)`; if that fails, skips to the next iteration.
- Returns nothing (`undefined`).

*Source: [preview.ts:341–352](../../../../packages/studio/src/preview.ts#L341-L352)*

### `extractCreateServer(mod)`

*Takes `mod`; returns optional `CreateViteServer`.*

- When the mod exists and the mod is an object and `"createServer" in mod`:
  - Sets the function to `(mod as { createServer: unknown }).createServer`.
  - Returns the function if the function is a function.
- Returns nothing (`undefined`).

*Source: [preview.ts:354–360](../../../../packages/studio/src/preview.ts#L354-L360)*

### `extractPluginFactory(mod)`

*Takes `mod`; returns optional `PluginFactory`.*

```mermaid
flowchart TD
    s1(["extractPluginFactory"])
    s2{"the mod is a function?"}
    s1 --> s2
    s3["Return mod"]
    s2 -- "Yes" --> s3
    s4{"the mod exists and the mod is an object and…?"}
    s2 --> s4
    s5["Handle branch"]
    s4 -- "Yes" --> s5
    s6(["Return undefined"])
    s4 --> s6
```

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

*Takes `dirs` (list of text) and `dep` (text); returns optional text.*

Finds the entry in the dirs where `fs.existsSync(path.join(dir, "node_modules", dep))`.

*Source: [preview.ts:375–377](../../../../packages/studio/src/preview.ts#L375-L377)*

### `loadThemeCss(root, dirs, useTailwind)`

*Takes `root` (text), `dirs` (list of text), and `useTailwind` (yes/no flag); returns text.*

- Calls `readProjectTokensCached(root)`.
- Returns cached ? `${cached.tokensCssText}\n` : " if the use tailwind is missing.
- Joins `["src", "packages", "apps"]
    .filter((dir) => fs.existsSync(path.join(root, dir)))
    .map((dir) => `@source "${path.join(root, dir).replaceAll("\\", "/")}";`)` with "\n".
- Calls `resolveDepBase(dirs, "tailwindcss")`.
- Sets the tw import to `twBase ? `@import "${path.join(twBase, "node_modules", "tailwindcss", "index.css").…`.
- Returns ``${twImport}\n${sources}\n`` if the cached is missing.
- Calls `cached.themeCssText .replace(/@import "tailwindcss"(?:\s+source\([^)]*\))?;/, twImport)…`.
- Returns ``${body}\n${cached.tokensCssText}\n``.

*Source: [preview.ts:379–397](../../../../packages/studio/src/preview.ts#L379-L397)*

### `inlinePreviewTokensCss(tokensCssText)`

*Takes `tokensCssText` (text); returns text.*

Delegates to ``${tokensCssText}html,body{background:var(--background);color:var(--foreground);}`.repl…`.

*Source: [preview.ts:399–401](../../../../packages/studio/src/preview.ts#L399-L401)*

### `previewHtml(root, reqUrl)`

*Takes `root` (text) and `reqUrl` (text); returns text.*

- Calls `new URL(reqUrl, "http://127.0.0.1").searchParams.get("theme")`.
- Sets the html class to `` class="${theme}"`` when the theme is "dark" or the theme is "light", otherwise "".
- Calls `readProjectTokensCached(root)`.
- Sets the inline css to `inlinePreviewTokensCss(cached.tokensCssText)` when the cached exists, otherwise "".
- Joins `[
    "<!doctype html>",
    `<html lang="en"${htmlClass}>`,
    "<head>",
    '  <meta charset="utf-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
    "  <title>Studio Preview</title>",
    ...(inlineCss ? [`  <style id="vibestack-preview-tokens">${inlineCss}</style>`] : []),
    "</head>",
    '<body class="min-h-screen bg-background text-foreground antialiased">',
    '  <div id="root"></div>',
    `  <script type="module" src="${VIRTUAL_ENTRY}"></script>`,
    "</body>",
    "</html>",
  ]` with "\n".

*Source: [preview.ts:403–423](../../../../packages/studio/src/preview.ts#L403-L423)*

### `previewEntryCode(allowedOrigins)`

*Takes `allowedOrigins` (set of text); returns text.*

Serializes `[...allowedOrigins]` to JSON, then returns `` import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from "re…`.

*Source: [preview.ts:425–668](../../../../packages/studio/src/preview.ts#L425-L668)*

### `previewPlugin(root, dirs, useTailwind, allowedOrigins)`

*Takes `root` (text), `dirs` (list of text), `useTailwind` (yes/no flag), and `allowedOrigins` (set of text); returns `PreviewPlugin`.*

- Builds a temporary path alongside the destination.
- Sets the entry ID to ``\0${VIRTUAL_ENTRY}``.
- Sets the last theme css to `readProjectTokensCached(root)?.themeCssText`.
- Sets the detach watcher to nothing (`undefined`).
- **`configureServer(server)`:**
  - Calls `detachWatcher?.()`.
  - Updates the detach watcher to nothing (`undefined`).
  - Helper **`canonical(p)`:**
    - Tries to delegates to `fs.realpathSync(p)`; if that fails, resolves path from `p`.
  - Calls `findProjectTokensFile(root)`.
  - When the tokens file exists and `server.watcher`:
    - Calls `canonical(tokensFile)`.
    - Calls `server.watcher.add(resolvedTokens)`.
    - Helper **`onTokenChange(file)`:**
      - Returns if `canonical(file)` is not the resolved tokens.
      - Calls `readProjectTokensCached(root)`.
      - Returns if the next is missing.
      - Sets the hot to `server.environments?.client?.hot` (falling back to the server's ws).
      - Sets the graph to `server.environments?.client?.moduleGraph` (falling back to the server's module graph).
      - Calls `inlinePreviewTokensCss(next.tokensCssText)`.
      - When the last theme css is set and the next's theme css text is the last theme css:
        - Calls `graph?.getModuleById(themeFile)`.
        - If the mod exists, calls `graph?.invalidateModule(mod, undefined, Date.now(), true)`.
        - Calls `hot?.send({ type: "custom", event: "vibestack:preview-tokens", data: { css: inlineCss }…`.
        - Returns.
      - Updates the last theme css to the next's theme css text.
      - Calls `hot?.send({ type: "custom", event: "vibestack:preview-tokens", data: { css: inlineCss }…`.
      - Calls `graph?.getModuleById(themeFile)`.
      - When the mod exists:
        - Calls `Date.now()`.
        - Calls `graph?.invalidateModule(mod, undefined, now, true)`.
        - When `mod.url`:
          - Calls `hot?.send({ type: "update", updates: [{ type: mod.type === "css" ? "css-update" : "js-u…`.
          - Returns.
      - Calls `hot?.send({ type: "full-reload", path: "*" })`.
    - Calls `server.watcher.on("change", onTokenChange)`.
    - Calls `server.watcher.on("add", onTokenChange)`.
    - Updates the detach watcher to `() => { server.watcher?.off?.("change", onTokenChange); ser…`.
    - Helper **`server.httpServer?.once("close")`** — Calls `detachWatcher?.()`, then updates the detach watcher to nothing (`undefined`).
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

*Takes `root` (text) and `dirs` (list of text); returns optional map from text to text.*

Returns nothing (`undefined`) if `fs.existsSync(path.join(root, "node_modules", "react"))`, calls `resolveDepBase(dirs, "react-dom")`, and returns nothing (`undefined`) when the base is missing or `!fs.existsSync(path.join(base, "node_modules", "react"))`, otherwise returns `{ "react/jsx-dev-runtime": path.join(base, "node_modules", "react", "jsx-dev-runtime.js")…`.

*Source: [preview.ts:802–813](../../../../packages/studio/src/preview.ts#L802-L813)*

### `startEmbeddedPreview(root, entry)`

*Takes `root` (text) and `entry` (`PreviewEntry`); asynchronously returns `PreviewInfo`.*

```mermaid
flowchart TD
    s1(["startEmbeddedPreview"])
    s2["Resolves path from import.meta.dirname / .."]
    s1 --> s2
    s3["searchDirs(root, studioRoot)"]
    s2 --> s3
    s4["concurrent"]
    s3 --> s4
    s5["extractCreateServer(viteMod)"]
    s4 --> s5
    s6["extractPluginFactory(reactMod)"]
    s5 --> s6
    s7{"the create vite server is missing or the re…?"}
    s6 --> s7
    s8["Removes root from servers"]
    s7 -- "Yes" --> s8
    s9["extractPluginFactory(tailwindMod)"]
    s7 --> s9
    s10["extractPluginFactory(vibelangMod)"]
    s9 --> s10
    s11["Set plugins"]
    s10 --> s11
    s12{"the vibelang plugin exists?"}
    s11 --> s12
    s13["Appends vibelangPlugin() to plugins"]
    s12 -- "Yes" --> s13
    s14["Appends reactPlugin() to plugins"]
    s12 --> s14
    s15{"the tailwind plugin exists?"}
    s14 --> s15
    s16["Appends tailwindPlugin() to plugins"]
    s15 -- "Yes" --> s16
    s17["Set optimize deps include"]
    s15 --> s17
    s18["For each dep in [effect, effect/Effect, effec…"]
    s17 --> s18
    s19["reactAliases(root, dirs)"]
    s18 --> s19
    s20["Set allow"]
    s19 --> s20
    s21["Protected scope + error handlers"]
    s20 --> s21
```

- Resolves path from `import.meta.dirname` / `".."`.
- Calls `searchDirs(root, studioRoot)`.
- Runs `loadFromDirs(dirs, "vite")` and `loadFromDirs(dirs, "@vitejs/plugin-react")` and `loadFromDirs(dirs, "@tailwindcss/vite")` and `loadFromDirs(dirs, "vibelang-vite")` concurrently.
- Calls `extractCreateServer(viteMod)`.
- Calls `extractPluginFactory(reactMod)`.
- When the create vite server is missing or the react plugin is missing:
  - Removes the root from the servers.
  - Returns an object containing `url`, `mode`, and `error`.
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
    - Returns an object containing `url`, `mode`, and `error`.
  - Returns an object containing `url` and `mode`.
  If `error (err)` occurs:
    - If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.
    - Removes the root from the servers.
    - Returns an object containing `url`, `mode`, and `error`.

*Source: [preview.ts:815–886](../../../../packages/studio/src/preview.ts#L815-L886)*

### `ensurePreview(root, components?, allowedOrigins?)`

Lazily start an embedded Vite/React preview server for `root`, or return `{ url: null, mode: "none" }`.

*Takes `root` (text), optional `components` (`ComponentIndex`), and optional `allowedOrigins` (list of text); asynchronously returns `PreviewInfo`.*

```mermaid
flowchart TD
    s1(["ensurePreview"])
    s2{"the root does not have react owner or !hasR…?"}
    s1 --> s2
    s3["Promise.resolve({ url: null, mode: none })"]
    s2 -- "Yes" --> s3
    s4["servers.get(root)"]
    s2 --> s4
    s5{"the existing exists?"}
    s4 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["Set entry"]
    s5 --> s7
    s8["entry.ready = startEmbeddedPreview(root, entr…"]
    s7 --> s8
    s9["Stores root → entry in servers"]
    s8 --> s9
    s10(["Return entry.ready"])
    s9 --> s10
```

- If the root does not have react owner or `!hasRunnableComponents(root, components)`, delegates to `Promise.resolve({ url: null, mode: "none" })`.
- Looks up the root in the servers.
- When the existing exists:
  - Sets the added to false.
  - Walks through each origin in the allowed origins:
    - When the existing's allowed origins does not contain the origin:
      - Calls `existing.allowedOrigins.add(origin)`.
      - Updates the added to true.
  - When the added exists and `existing.server`:
    - Sets the graph to `existing.server.environments?.client?.moduleGraph` (falling back to the existing's server module graph).
    - Calls `graph?.getModuleById(`\0${VIRTUAL_ENTRY}`)`.
    - If the mod exists, calls `graph?.invalidateModule(mod, undefined, Date.now(), true)`.
  - Returns the existing's ready.
- Sets the entry to an object containing `ready`, `url`, `mode`, and `allowedOrigins`.
- Updates `entry.ready = startEmbeddedPreview(root, entry)`.
- Saves the root in the servers.
- Returns the entry's ready.

*Source: [preview.ts:889–914](../../../../packages/studio/src/preview.ts#L889-L914)*

### `closePreview(root)`

Shut down the embedded preview Vite server for `root`, if one was started.

*Takes `root` (text).*

- Removes the root from the tokens cache.
- Looks up the root in the servers.
- Returns if the entry is missing.
- Removes the root from the servers.
- Awaits `entry.ready.catch(() => undefined)`.
- If `entry.server`, awaits `entry.server.close().catch(() => undefined)`.

*Source: [preview.ts:917–924](../../../../packages/studio/src/preview.ts#L917-L924)*
