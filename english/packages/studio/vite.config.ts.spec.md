# vite.config.ts

*Source: [packages/studio/vite.config.ts](../../../packages/studio/vite.config.ts) · TypeScript · rev `854f4b0da587`*

## Behavior

### `here`

Calls `path.dirname(fileURLToPath(import.meta.url))`.

*Source: [vite.config.ts:15](../../../packages/studio/vite.config.ts#L15)*

### `packagesDir`

Calls `path.resolve(here, "..")`.

*Source: [vite.config.ts:16](../../../packages/studio/vite.config.ts#L16)*

### `tokensPath`

Calls `fileURLToPath(import.meta.resolve("@repo/design-system/tokens.json"))`.

*Source: [vite.config.ts:17](../../../packages/studio/vite.config.ts#L17)*

### `THEME`

Calls `path.join(here, "src/page/theme.css")`.

*Source: [vite.config.ts:18](../../../packages/studio/vite.config.ts#L18)*

### `readTokenParts()`

*Returns `{ theme: string; tokens: string; }`.*

Calls `parseTokens(JSON.parse(fs.readFileSync(tokensPath, "utf8")))`, sets the theme to ``${themeCss(parsed).replace('@import "./tokens.css";', '@import "@repo/ui/styles.cs…`, and returns `{ theme, tokens: tokensCss(parsed) }`.

*Source: [vite.config.ts:22–26](../../../packages/studio/vite.config.ts#L22-L26)*

### `tokensHmrClientSource(initialCss)`

*Takes `initialCss` (`string`); returns `string`.*

Delegates to `[ `const INITIAL_CSS = ${JSON.stringify(initialCss)};`, `function applyStudioTokens(css…`.

*Source: [vite.config.ts:28–47](../../../packages/studio/vite.config.ts#L28-L47)*

### `watchTokenFile(file, onChange)`

*Takes `file` (`string`) and `onChange` (`() => void`); returns `() => void`.*

- Calls `path.dirname(file)`.
- Calls `path.basename(file)`.
- Sets the directory watch to nothing (`undefined`).
- Sets the file watch to nothing (`undefined`).
- Sets the retry to nothing (`undefined`).
- Sets the active to true.
- Sets the schedule open to `(attempt: number, delay: number) => { if (retry) clearTimeout(retry); retry = setTi…`.
- Sets the open file to `(attempt = 0) => { fileWatch?.close(); fileWatch = undefined; if (!active || attemp…`.
- Tries the following:
  - Updates the directory watch to `fs.watch(dir, { persistent: false }, (_ev, name) => { if (!…`.
  - Calls `dirWatch.on("error", () => { dirWatch?.close(); dirWatch = undefined; })`.
  On failure:
    - Updates the directory watch to nothing (`undefined`).
- Calls `openFile(0)`.
- Updates the active to false.
- If the retry exists, calls `clearTimeout(retry)`.
- Closes the directory watch.
- Closes the file watch.

*Source: [vite.config.ts:49–99](../../../packages/studio/vite.config.ts#L49-L99)*

### `theme()`

`virtual:studio-theme.css`: the design system's Tailwind theme and tokens, and the shared components' classes (@repo/ui/styles.css).

*Returns `Plugin`.*

- Sets the last theme to nothing (`undefined`).
- Sets the last tokens to nothing (`undefined`).
- Sets the fast path css to "".
- Sets the detach to nothing (`undefined`).
- **`resolveId(id)`** — Returns the theme (`THEME`) if the ID is "virtual:studio-theme.css", then returns the resolved tokens hmr (`RESOLVED_TOKENS_HMR`) when the ID is the virtual tokens hmr (`VIRTUAL_TOKENS_HMR`), otherwise returns nothing (`undefined`).
- **`load(id)`:**
  - If the ID is the resolved tokens hmr (`RESOLVED_TOKENS_HMR`), delegates to `tokensHmrClientSource(fastPathCss)`.
  - Returns nothing (`undefined`) if the ID is not the theme (`THEME`).
  - Calls `this.addWatchFile(tokensPath)`.
  - Calls `readTokenParts()`.
  - Updates the last theme to the parts' theme.
  - Updates the last tokens to the parts' tokens.
  - Returns ``${parts.theme}\n${parts.tokens}\n``.
- **`configureServer(server)`:**
  - Calls `detach?.()`.
  - Updates the detach to nothing (`undefined`).
  - Sets the canonical to `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
  - Calls `canonical(tokensPath)`.
  - Calls `server.watcher.add(resolvedTokens)`.
  - Sets the on tokens to `(file: string) => { if (canonical(file) !== resolvedTokens) return; let parts: { th…`.
  - Calls `server.watcher.on("change", onTokens)`.
  - Calls `server.watcher.on("add", onTokens)`.
  - Calls `watchTokenFile(resolvedTokens, () => onTokens(resolvedTokens))`.
  - Updates the detach to `() => { stopDirect(); server.watcher.off("change", onTokens…`.
  - Calls `server.httpServer?.once("close", () => { detach?.(); detach = undefined; })`.
- **`closeWatcher()`** — Calls `detach?.()`, then updates the detach to nothing (`undefined`).

*Source: [vite.config.ts:102–195](../../../packages/studio/vite.config.ts#L102-L195)*

### `precompiledVibe(outDir)`

Reuses the VibeLang JS already compiled by `scripts/build.mjs`, skipping a duplicate compiler run during `pnpm build`.

*Takes `outDir` (`string`); returns `Plugin`.*

Returns `{ name: "studio-precompiled-vibe", enforce: "pre", resolveId(source, importer) { if (!imp…`.

*Source: [vite.config.ts:198–209](../../../packages/studio/vite.config.ts#L198-L209)*

### `pageFiles()`

*Returns `Plugin`.*

Returns `{ name: "studio-page-files", apply: "build", writeBundle: { order: "post", handler({ dir …`.

*Source: [vite.config.ts:211–222](../../../packages/studio/vite.config.ts#L211-L222)*

### `usePrecompiled`

*Returns `boolean`.*

Calls `Boolean(vibeOutDir && fs.existsSync(path.join(vibeOutDir, "studio", "gen", "components.…`.

*Source: [vite.config.ts:225](../../../packages/studio/vite.config.ts#L225)*
