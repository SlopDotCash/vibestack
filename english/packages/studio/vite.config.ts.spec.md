# vite.config.ts

*Source: [packages/studio/vite.config.ts](../../../packages/studio/vite.config.ts) · TypeScript · rev `854f4b0da587`*

## Overview

```mermaid
flowchart LR
    packagesDir["packagesDir"]
    here["here"]
    THEME["THEME"]
    theme["theme"]
    readTokenParts["readTokenParts"]
    tokensPath["tokensPath"]
    tokensHmrClientSource["tokensHmrClientSource"]
    watchTokenFile["watchTokenFile"]
    packagesDir --> here
    THEME --> here
    THEME --> theme
    readTokenParts --> tokensPath
    theme --> tokensHmrClientSource
    theme --> tokensPath
    theme --> readTokenParts
    theme --> THEME
    theme --> watchTokenFile
```

## Behavior

### `here`

Gets the parent directory of `fileURLToPath(import.meta.url)`.

*Source: [vite.config.ts:15](../../../packages/studio/vite.config.ts#L15)*

### `packagesDir`

Resolves path from `here` / `".."`.

*Source: [vite.config.ts:16](../../../packages/studio/vite.config.ts#L16)*

### `tokensPath`

Calls `fileURLToPath(import.meta.resolve("@repo/design-system/tokens.json"))`.

*Source: [vite.config.ts:17](../../../packages/studio/vite.config.ts#L17)*

### `THEME`

Builds a temporary path alongside the destination.

*Source: [vite.config.ts:18](../../../packages/studio/vite.config.ts#L18)*

### `readTokenParts()`

*Returns `{ theme: string; tokens: string; }`.*

Calls `parseTokens(JSON.parse(fs.readFileSync(tokensPath, "utf8")))`, sets the theme to ``${themeCss(parsed).replace('@import "./tokens.css";', '@import "@repo/ui/styles.cs…`, and returns `{ theme, tokens: tokensCss(parsed) }`.

*Source: [vite.config.ts:22–26](../../../packages/studio/vite.config.ts#L22-L26)*

### `tokensHmrClientSource(initialCss)`

*Takes `initialCss` (text); returns text.*

Joins `[
    `const INITIAL_CSS = ${JSON.stringify(initialCss)};`,
    `function applyStudioTokens(css) {`,
    `  const existing = document.querySelector("style[data-vibestack-tokens]");`,
    `  if (!css) { existing?.remove(); return; }`,
    `  const el = existing ?? document.createElement("style");`,
    `  if (!existing) el.setAttribute("data-vibestack-tokens", "1");`,
    `  el.textContent = css;`,
    `  document.head.appendChild(el);`,
    `}`,
    `if (INITIAL_CSS) applyStudioTokens(INITIAL_CSS);`,
    `if (import.meta.hot) {`,
    `  import.meta.hot.on("studio:tokens", (data) => {`,
    `    if (data && typeof data.css === "string") applyStudioTokens(data.css);`,
    `  });`,
    `}`,
    "",
  ]` with "\n".

*Source: [vite.config.ts:28–47](../../../packages/studio/vite.config.ts#L28-L47)*

### `watchTokenFile(file, onChange)`

*Takes `file` (text) and `onChange` (function returning nothing); returns function returning nothing.*

```mermaid
flowchart TD
    s1(["watchTokenFile"])
    s2["Gets the parent directory of file"]
    s1 --> s2
    s3["Gets the file name of file"]
    s2 --> s3
    s4["Set directory watch"]
    s3 --> s4
    s5["Set file watch"]
    s4 --> s5
    s6["Set retry"]
    s5 --> s6
    s7["Set active"]
    s6 --> s7
    s8["Set scheduleOpen(attempt, delay)"]
    s7 --> s8
    s9["Set openFile(attempt)"]
    s8 --> s9
    s10["Protected scope + error handlers"]
    s9 --> s10
    s11["openFile(0)"]
    s10 --> s11
    s12["active = false"]
    s11 --> s12
    s13{"the retry exists?"}
    s12 --> s13
    s14["clearTimeout(retry)"]
    s13 -- "Yes" --> s14
    s15["Closes dirWatch"]
    s13 --> s15
    s16["Closes fileWatch"]
    s15 --> s16
```

- Gets the parent directory of `file`.
- Gets the file name of `file`.
- Sets the directory watch to nothing (`undefined`).
- Sets the file watch to nothing (`undefined`).
- Sets the retry to nothing (`undefined`).
- Sets the active to true.
- Helper **`scheduleOpen(attempt, delay)`:**
  - If the retry exists, calls `clearTimeout(retry)`.
  - Updates the retry to `setTimeout(() => { retry = undefined; openFile(attempt); },…`.
  - Calls `retry.unref?.()`.
- Helper **`openFile(attempt)`:**
  - Closes the file watch.
  - Updates the file watch to nothing (`undefined`).
  - Returns if the active is missing or the attempt exceeds 4.
  - When `!fs.existsSync(file)`:
    - Calls `scheduleOpen(attempt + 1, 35 * (attempt + 1))`.
    - Returns.
  - Tries the following:
    - Updates the file watch to `fs.watch(file, { persistent: false }, (ev) => { if (!active…`.
    - Helper **`fileWatch.on("error")`** — Closes the file watch, then updates the file watch to nothing (`undefined`).
    On failure:
      - Updates the file watch to nothing (`undefined`).
- Tries the following:
  - Updates the directory watch to `fs.watch(dir, { persistent: false }, (_ev, name) => { if (!…`.
  - Helper **`dirWatch.on("error")`** — Closes the directory watch, then updates the directory watch to nothing (`undefined`).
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
  - Helper **`canonical(p)`:**
    - Tries to delegates to `fs.realpathSync(p)`; if that fails, resolves path from `p`.
  - Calls `canonical(tokensPath)`.
  - Calls `server.watcher.add(resolvedTokens)`.
  - Helper **`onTokens(file)`:**
    - Returns if `canonical(file)` is not the resolved tokens.
    - Sets the parts to nothing (`undefined`).
    - Tries to updates the parts to `readTokenParts()`; if that fails, returns.
    - Sets the graph to `server.environments?.client?.moduleGraph` (falling back to the server's module graph).
    - Sets the hot to `server.environments?.client?.hot` (falling back to the server's ws).
    - When the last theme is set and the parts' theme is the last theme:
      - Returns if the parts' tokens is the last tokens.
      - Updates the last tokens to the parts' tokens.
      - Updates the fast path css to the parts' tokens.
      - Calls `graph.getModuleById(RESOLVED_TOKENS_HMR)`.
      - If the virtual mod exists, calls `graph.invalidateModule(virtualMod as never)`.
      - Calls `hot.send({ type: "custom", event: "studio:tokens", data: { css: parts.tokens } })`.
      - Returns.
    - Updates the last theme to the parts' theme.
    - Updates the last tokens to the parts' tokens.
    - Updates the fast path css to "".
    - Calls `graph.getModuleById(RESOLVED_TOKENS_HMR)`.
    - If the virtual mod exists, calls `graph.invalidateModule(virtualMod as never)`.
    - Calls `hot.send({ type: "custom", event: "studio:tokens", data: { css: "" } })`.
    - Calls `graph.getModuleById(THEME)`.
    - When the mod exists:
      - Calls `Date.now()`.
      - Calls `graph.invalidateModule(mod as never, undefined, now, true)`.
      - When `mod.url`:
        - Calls `hot.send({ type: "update", updates: [{ type: mod.type === "css" ? "css-update" : "js-up…`.
        - Returns.
    - Calls `hot.send({ type: "full-reload", path: "*" })`.
  - Calls `server.watcher.on("change", onTokens)`.
  - Calls `server.watcher.on("add", onTokens)`.
  - Calls `watchTokenFile(resolvedTokens, () => onTokens(resolvedTokens))`.
  - Updates the detach to `() => { stopDirect(); server.watcher.off("change", onTokens…`.
  - Helper **`server.httpServer?.once("close")`** — Calls `detach?.()`, then updates the detach to nothing (`undefined`).
- **`closeWatcher()`** — Calls `detach?.()`, then updates the detach to nothing (`undefined`).

*Source: [vite.config.ts:102–195](../../../packages/studio/vite.config.ts#L102-L195)*

### `precompiledVibe(outDir)`

Reuses the VibeLang JS already compiled by `scripts/build.mjs`, skipping a duplicate compiler run during `pnpm build`.

*Takes `outDir` (text); returns `Plugin`.*

Returns an object containing `name` and `enforce`.

*Source: [vite.config.ts:198–209](../../../packages/studio/vite.config.ts#L198-L209)*

### `pageFiles()`

*Returns `Plugin`.*

Returns an object containing `name`, `apply`, `writeBundle`, and `order`.

*Source: [vite.config.ts:211–222](../../../packages/studio/vite.config.ts#L211-L222)*

### `usePrecompiled`

*Returns yes/no flag.*

Calls `Boolean(vibeOutDir && fs.existsSync(path.join(vibeOutDir, "studio", "gen", "components.…`.

*Source: [vite.config.ts:225](../../../packages/studio/vite.config.ts#L225)*
