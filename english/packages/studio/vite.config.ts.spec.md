# Module Specification: `vite.config.ts`

- **Source:** `packages/studio/vite.config.ts` (TypeScript, rev `854f4b0da587`)
- **Coverage:** 15 explained · 0 partial · 0 opaque (15 declarations)

## Behaviors

### `here` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `here`: Calls `path.dirname(fileURLToPath(import.meta.url))`.

<details>
<summary>Details & Provenance (`vite.config.ts:L15`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/vite.config.ts:15-15` (offsets `770..828`, hash `c8104fd6fdb6`)

</details>

### `packagesDir` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `packagesDir`: Calls `path.resolve(here, "..")`.

<details>
<summary>Details & Provenance (`vite.config.ts:L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/vite.config.ts:16-16` (offsets `829..874`, hash `5af73e85c1e2`)

</details>

### `tokensPath` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `tokensPath`: Calls `fileURLToPath(import.meta.resolve("@repo/design-system/tokens.json"))`.

<details>
<summary>Details & Provenance (`vite.config.ts:L17`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/vite.config.ts:17-17` (offsets `875..964`, hash `14b497cc21d6`)

</details>

### `THEME` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `THEME`: Calls `path.join(here, "src/page/theme.css")`.

<details>
<summary>Details & Provenance (`vite.config.ts:L18`, status: explained)</summary>

- Raw return type: `any`
- Source span: `packages/studio/vite.config.ts:18-18` (offsets `965..1017`, hash `602207883f47`)

</details>

### `readTokenParts` (function)

- **Contract (declared/inferred):** Returns `{ theme: string; tokens: string; }`

**Execution sequence:**
1. Stores as `parsed`: Calls `parseTokens(JSON.parse(fs.readFileSync(tokensPath, "utf8")))`.
2. Sets `theme` to ``${themeCss(parsed).replace('@import "./tokens.css";', '@import "@repo/ui/styles.cs…`.
3. Returns `{ theme, tokens: tokensCss(parsed) }`.

<details>
<summary>Details & Provenance (`vite.config.ts:L22-L26`, status: explained)</summary>

- Raw return type: `{ theme: string; tokens: string; }`
- Source span: `packages/studio/vite.config.ts:22-26` (offsets `1120..1432`, hash `7ae4bda963a8`)

</details>

### `tokensHmrClientSource` (function)

- **Inputs:** `initialCss: string`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. Returns result of: Calls `[ `const INITIAL_CSS = ${JSON.stringify(initialCss)};`, `function applyStudioTokens(css…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L28-L47`, status: explained)</summary>

- Raw return type: `string`
- Source span: `packages/studio/vite.config.ts:28-47` (offsets `1434..2226`, hash `1d20aa186741`)

</details>

### `watchTokenFile` (function)

- **Inputs:** `file: string`, `onChange: () => void`
- **Contract (declared/inferred):** Returns `() => void`

**Execution sequence:**
1. Stores as `dir`: Calls `path.dirname(file)`.
2. Stores as `baseName`: Calls `path.basename(file)`.
3. Sets `dirWatch` to `undefined`.
4. Sets `fileWatch` to `undefined`.
5. Sets `retry` to `undefined`.
6. Sets `active` to `true`.
7. Sets `scheduleOpen` to `(attempt: number, delay: number) => { if (retry) clearTimeout(retry); retry = setTi…`.
8. Sets `openFile` to `(attempt = 0) => { fileWatch?.close(); fileWatch = undefined; if (!active || attemp…`.
9. **Runs protected scope** with failure handling:
   1. Mutates state: dirWatch = fs.watch(dir, { persistent: false }, (_ev, name) => { if (!….
   2. Calls `dirWatch.on("error", () => { dirWatch?.close(); dirWatch = undefined; })`.
   **On failure** (`any exception`):
      1. Mutates state: dirWatch = undefined.
10. Calls `openFile(0)`.
11. Mutates state: active = false.
12. **If** `retry`:
   1. Calls `clearTimeout(retry)`.
13. Closes `dirWatch`.
14. Closes `fileWatch`.

<details>
<summary>Details & Provenance (`vite.config.ts:L49-L99`, status: explained)</summary>

- Raw return type: `() => void`
- Source span: `packages/studio/vite.config.ts:49-99` (offsets `2228..3775`, hash `2530918a1169`)

</details>

### `theme` (function)

- **Author intent (jsdoc):** `virtual:studio-theme.css`: the design system's Tailwind theme and tokens, and the shared components' classes (@repo/ui/styles.css).
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Sets `lastTheme` to `undefined`.
2. Sets `lastTokens` to `undefined`.
3. Sets `fastPathCss` to `""`.
4. Sets `detach` to `undefined`.
5. **Implements service methods:**
   **Method** `resolveId(id)`:
      1. **If** `id === "virtual:studio-theme.css"`:
         1. Returns `THEME`.
      2. **If** `id === VIRTUAL_TOKENS_HMR`:
         1. Returns `RESOLVED_TOKENS_HMR`.
      3. Returns `undefined`.
   **Method** `load(id)`:
      1. **If** `id === RESOLVED_TOKENS_HMR`:
         1. Returns result of: Calls `tokensHmrClientSource(fastPathCss)`.
      2. **If** `id !== THEME`:
         1. Returns `undefined`.
      3. Calls `this.addWatchFile(tokensPath)`.
      4. Stores as `parts`: Calls `readTokenParts()`.
      5. Mutates state: lastTheme = parts.theme.
      6. Mutates state: lastTokens = parts.tokens.
      7. Returns ``${parts.theme}\n${parts.tokens}\n``.
   **Method** `configureServer(server)`:
      1. Calls `detach?.()`.
      2. Mutates state: detach = undefined.
      3. Sets `canonical` to `(p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p);…`.
      4. Stores as `resolvedTokens`: Calls `canonical(tokensPath)`.
      5. Calls `server.watcher.add(resolvedTokens)`.
      6. Sets `onTokens` to `(file: string) => { if (canonical(file) !== resolvedTokens) return; let parts: { th…`.
      7. Calls `server.watcher.on("change", onTokens)`.
      8. Calls `server.watcher.on("add", onTokens)`.
      9. Stores as `stopDirect`: Calls `watchTokenFile(resolvedTokens, () => onTokens(resolvedTokens))`.
      10. Mutates state: detach = () => { stopDirect(); server.watcher.off("change", onTokens….
      11. Calls `server.httpServer?.once("close", () => { detach?.(); detach = undefined; })`.
   **Method** `closeWatcher()`:
      1. Calls `detach?.()`.
      2. Mutates state: detach = undefined.

<details>
<summary>Details & Provenance (`vite.config.ts:L102-L195`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/studio/vite.config.ts:102-195` (offsets `3917..7367`, hash `f99cc7f6db6d`)

</details>

### `precompiledVibe` (function)

- **Author intent (jsdoc):** Reuses the VibeLang JS already compiled by `scripts/build.mjs`, skipping a duplicate compiler run during `pnpm build`.
- **Inputs:** `outDir: string`
- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Returns `{ name: "studio-precompiled-vibe", enforce: "pre", resolveId(source, importer) { if (!imp…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L198-L209`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/studio/vite.config.ts:198-209` (offsets `7495..8022`, hash `01a864a7f086`)

</details>

### `pageFiles` (function)

- **Contract (declared/inferred):** Returns `Plugin`

**Execution sequence:**
1. Returns `{ name: "studio-page-files", apply: "build", writeBundle: { order: "post", handler({ dir …`.

<details>
<summary>Details & Provenance (`vite.config.ts:L211-L222`, status: explained)</summary>

- Raw return type: `Plugin`
- Source span: `packages/studio/vite.config.ts:211-222` (offsets `8024..8359`, hash `4c9639be6d1c`)

</details>

### `usePrecompiled` (value)

- **Contract (declared/inferred):** Returns `boolean`

**Execution sequence:**
1. Stores as `usePrecompiled`: Calls `Boolean(vibeOutDir && fs.existsSync(path.join(vibeOutDir, "studio", "gen", "components.…`.

<details>
<summary>Details & Provenance (`vite.config.ts:L225`, status: explained)</summary>

- Raw return type: `boolean`
- Source span: `packages/studio/vite.config.ts:225-225` (offsets `8409..8533`, hash `62f8099f7f4a`)

</details>
