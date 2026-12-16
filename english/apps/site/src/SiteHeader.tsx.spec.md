# SiteHeader.tsx

*Source: [apps/site/src/SiteHeader.tsx](../../../../apps/site/src/SiteHeader.tsx) · TypeScript · rev `417303325513`*

## Behavior

### `VibestackLogo({ className })`

*Takes `{ className }: { readonly className?: string }`.*

Returns `<svg viewBox="0 0 32 32" aria-hidden className={cn("size-7 flex-none", className)} > <pat…`.

*Source: [SiteHeader.tsx:4–22](../../../../apps/site/src/SiteHeader.tsx#L4-L22)*

### `GitHubMark()`

Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current"> <path d="M8 0.2A7.8…`.

*Source: [SiteHeader.tsx:24–30](../../../../apps/site/src/SiteHeader.tsx#L24-L30)*

### `StarMark()`

Returns `<svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-none stroke-current" stroke…`.

*Source: [SiteHeader.tsx:32–45](../../../../apps/site/src/SiteHeader.tsx#L32-L45)*

### `ThemeMarks()`

Returns `<> <svg viewBox="0 0 16 16" aria-hidden className="hidden size-4 fill-none stroke-current…`.

*Source: [SiteHeader.tsx:47–72](../../../../apps/site/src/SiteHeader.tsx#L47-L72)*

### `toggleTheme()`

- Computes `root` as `document.documentElement`.
- Computes `dark` as `root.classList.contains("dark") || (!root.classList.contains("light") && window.mat…`.
- Computes `next` as `dark ? "light" : "dark"`.
- Calls `root.classList.toggle("dark", next === "dark")`.
- Calls `root.classList.toggle("light", next === "light")`.
- Tries to call `window.localStorage.setItem(THEME_KEY, next)`; if that fails, returns.

*Source: [SiteHeader.tsx:76–89](../../../../apps/site/src/SiteHeader.tsx#L76-L89)*

### `SiteHeader({ inDocs = false })`

*Takes `{ inDocs = false }: { readonly inDocs?: boolean }`.*

Returns `<header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 …`.

*Source: [SiteHeader.tsx:91–124](../../../../apps/site/src/SiteHeader.tsx#L91-L124)*
