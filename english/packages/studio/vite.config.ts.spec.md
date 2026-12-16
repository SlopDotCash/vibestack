# vite.config.ts

*Source: [packages/studio/vite.config.ts](../../../packages/studio/vite.config.ts) · TypeScript · rev `854f4b0da587`*

## Behavior

### `here`

Calls `path.dirname(fileURLToPath(import.meta.url))` (as `here`).

*Source: [vite.config.ts:15](../../../packages/studio/vite.config.ts#L15)*

### `packagesDir`

Calls `path.resolve(here, "..")` (as `packagesDir`).

*Source: [vite.config.ts:16](../../../packages/studio/vite.config.ts#L16)*

### `tokensPath`

Calls `fileURLToPath(import.meta.resolve("@repo/design-system/tokens.json"))` (as `tokensPath`).

*Source: [vite.config.ts:17](../../../packages/studio/vite.config.ts#L17)*

### `THEME`

Calls `path.join(here, "src/page/theme.css")` (as `THEME`).

*Source: [vite.config.ts:18](../../../packages/studio/vite.config.ts#L18)*

### `readTokenParts()`

*Returns `{ theme: string; tokens: string; }`.*

Calls `parseTokens(JSON.parse(fs.readFileSync(tokensPath, "utf8")))` (as `parsed`), computes `theme` as ``${themeCss(parsed).replace('@import "./tokens.css";', '@import "@repo/ui/styles.cs…`, and returns `{ theme, tokens: tokensCss(parsed) }`.

*Source: [vite.config.ts:22–26](../../../packages/studio/vite.config.ts#L22-L26)*

### `tokensHmrClientSource(initialCss)`

*Takes `initialCss: string`; returns `string`.*

Returns the result of `[ `const INITIAL_CSS = ${JSON.stringify(initialCss)};`, `function applyStudioTokens(css…`.

*Source: [vite.config.ts:28–47](../../../packages/studio/vite.config.ts#L28-L47)*

### `watchTokenFile(file, onChange)`

*Takes `file: string`, `onChange: () => void`; returns `() => void`.*

- Calls `path.dirname(file)` (as `dir`).
- Calls `path.basename(file)` (as `baseName`).
- Computes `dirWatch` as `undefined`.
- Computes `fileWatch` as `undefined`.
- Computes `retry` as `undefined`.
- Computes `active` as `true`.
- Computes `scheduleOpen` as `(attempt: number, delay: number) => { if (retry) clearTimeout(retry); retry = setTi…`.
- Computes `openFile` as `(attempt = 0) => { fileWatch?.close(); fileWatch = undefined; if (!active || attemp…`.
- **Tries the following:**
  - Updates `dirWatch = fs.watch(dir, { persistent: false }, (_ev, name) => { if (!…`.
  - Calls `dirWatch.on("error", () => { dirWatch?.close(); dirWatch = undefined; })`.
  **On failure:**
    - Updates `dirWatch = undefined`.
- Calls `openFile(0)`.
- Updates `active = false`.
- If `retry`, calls `clearTimeout(retry)`.
- Closes `dirWatch`.
- Closes `fileWatch`.

*Source: [vite.config.ts:49–99](../../../packages/studio/vite.config.ts#L49-L99)*

### `theme()`

`virtual:studio-theme.css`: the design system's Tailwind theme and tokens, and the shared components' classes (@repo/ui/styles.css).

*Returns `Plugin`.*

- Computes `lastTheme` as `undefined`.
- Computes `lastTokens` as `undefined`.
- Computes `fastPathCss` as `""`.
- Computes `detach` as `undefined`.
- **`resolveId(id)`:**
  - Returns `THEME` if `id` is "virtual:studio-theme.css".
  - Returns `RESOLVED_TOKENS_HMR` if `id` is `VIRTUAL_TOKENS_HMR`.
  - Returns `undefined`.
- **`load(id)`:**
  - If `id` is `RESOLVED_TOKENS_HMR`, returns the result of `tokensHmrClientSource(fastPathCss)`.
  - Returns `undefined` if `id` is not `THEME`.
  - Calls `this.addWatchFile(tokensPath)`.
  - Calls `readTokenParts()` (as `parts`).
  - Updates `lastTheme = parts.theme`.
  - Updates `lastTokens = parts.tokens`.
  - Returns ``${parts.theme}\n${parts.tokens}\n``.
- **`configureServer(server)`:**
  - Calls `detach?.()`.
  - Updates `detach = undefined`.
  - Computes `canonical` as `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
  - Calls `canonical(tokensPath)` (as `resolvedTokens`).
  - Calls `server.watcher.add(resolvedTokens)`.
  - Computes `onTokens` as `(file: string) => { if (canonical(file) !== resolvedTokens) return; let parts: { th…`.
  - Calls `server.watcher.on("change", onTokens)`.
  - Calls `server.watcher.on("add", onTokens)`.
  - Calls `watchTokenFile(resolvedTokens, () => onTokens(resolvedTokens))` (as `stopDirect`).
  - Updates `detach = () => { stopDirect(); server.watcher.off("change", onTokens…`.
  - Calls `server.httpServer?.once("close", () => { detach?.(); detach = undefined; })`.
- **`closeWatcher()`** — Calls `detach?.()`, then updates `detach = undefined`.

*Source: [vite.config.ts:102–195](../../../packages/studio/vite.config.ts#L102-L195)*

### `precompiledVibe(outDir)`

Reuses the VibeLang JS already compiled by `scripts/build.mjs`, skipping a duplicate compiler run during `pnpm build`.

*Takes `outDir: string`; returns `Plugin`.*

Returns `{ name: "studio-precompiled-vibe", enforce: "pre", resolveId(source, importer) { if (!imp…`.

*Source: [vite.config.ts:198–209](../../../packages/studio/vite.config.ts#L198-L209)*

### `pageFiles()`

*Returns `Plugin`.*

Returns `{ name: "studio-page-files", apply: "build", writeBundle: { order: "post", handler({ dir …`.

*Source: [vite.config.ts:211–222](../../../packages/studio/vite.config.ts#L211-L222)*

### `usePrecompiled`

*Returns `boolean`.*

Calls `Boolean(vibeOutDir && fs.existsSync(path.join(vibeOutDir, "studio", "gen", "components.…` (as `usePrecompiled`).

*Source: [vite.config.ts:225](../../../packages/studio/vite.config.ts#L225)*
