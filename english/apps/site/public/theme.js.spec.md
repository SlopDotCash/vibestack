# theme.js

*Source: [apps/site/public/theme.js](../../../../apps/site/public/theme.js) · TypeScript · rev `51384da460ad`*

## Behavior

### `(module top-level)`

- Tries the following:
  - Calls `globalThis.localStorage.getItem("vibestack-theme")`.
  - If the theme is "dark" or the theme is "light", calls `globalThis.document.documentElement.classList.add(theme)`.
  On failure:
    - Reads `void 0`.

*Source: [theme.js:1–6](../../../../apps/site/public/theme.js#L1-L6)*
