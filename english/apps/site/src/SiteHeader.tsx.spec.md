# SiteHeader.tsx

*Source: [apps/site/src/SiteHeader.tsx](../../../../apps/site/src/SiteHeader.tsx) · TypeScript · rev `417303325513`*

## Overview

```mermaid
flowchart LR
    SiteHeader["SiteHeader"]
    VibestackLogo["VibestackLogo"]
    GitHubMark["GitHubMark"]
    StarMark["StarMark"]
    ThemeMarks["ThemeMarks"]
    SiteHeader --> VibestackLogo
    SiteHeader --> GitHubMark
    SiteHeader --> StarMark
    SiteHeader --> ThemeMarks
```

## Behavior

### `VibestackLogo(className?)`

*Accepts props optional `className` (text).*

Renders a layout.

*Source: [SiteHeader.tsx:4–22](../../../../apps/site/src/SiteHeader.tsx#L4-L22)*

### `GitHubMark()`

Renders a layout.

*Source: [SiteHeader.tsx:24–30](../../../../apps/site/src/SiteHeader.tsx#L24-L30)*

### `StarMark()`

Renders a layout.

*Source: [SiteHeader.tsx:32–45](../../../../apps/site/src/SiteHeader.tsx#L32-L45)*

### `ThemeMarks()`

Renders a UI section.

*Source: [SiteHeader.tsx:47–72](../../../../apps/site/src/SiteHeader.tsx#L47-L72)*

### `toggleTheme()`

- Sets the root to the document's document element.
- Sets the dark to whether `root.classList.contains("dark")` or `(!root.classList.contains("light") && window.mat…`.
- Sets the next to "light" when the dark exists, otherwise "dark".
- Calls `root.classList.toggle("dark", next === "dark")`.
- Calls `root.classList.toggle("light", next === "light")`.
- Tries to call `window.localStorage.setItem(THEME_KEY, next)`; if that fails, returns.

*Source: [SiteHeader.tsx:76–89](../../../../apps/site/src/SiteHeader.tsx#L76-L89)*

### `SiteHeader(inDocs?)`

*Accepts props optional `inDocs` (yes/no flag).*

Renders a "Vibestack home" layout, composed of `VibestackLogo`, `Button`, `ThemeMarks`, `GitHubMark`, `StarMark`.

*Source: [SiteHeader.tsx:91–124](../../../../apps/site/src/SiteHeader.tsx#L91-L124)*
