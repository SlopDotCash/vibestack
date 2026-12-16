# StackFooter.tsx

*Source: [apps/site/src/StackFooter.tsx](../../../../apps/site/src/StackFooter.tsx) · TypeScript · rev `780ad8a0a89d`*

## Data Shapes & Contracts

### `StackLink` *(Data Shape)* · [StackFooter.tsx:5–9](../../../../apps/site/src/StackFooter.tsx#L5-L9)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **name** | text | required, read-only |
| **href** | text | required, read-only |
| **icon** | `ReactNode` | required, read-only |

## Behavior

### `STACK_LINKS`

| name | href | icon |
| :--- | :--- | :--- |
| "Quint" | "https://quint-lang.org" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Vibelang" | "https://github.com/smithersai/vibelang" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Dafny" | "https://dafny.org" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "LemmaScript" | "https://github.com/midspiral/LemmaScript" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Bombadil" | "https://github.com/antithesishq/bombadil" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Storybook" | "https://storybook.js.org" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Effect.ts" | "https://effect.website" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "React" | "https://react.dev" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "Tailwind" | "https://tailwindcss.com" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "shadcn/ui" | "https://ui.shadcn.com" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |
| "ESLint" | "https://eslint.org" | ( <svg viewBox="0 0 24 24" aria-hidden classNam… |

*Source: [StackFooter.tsx:11–127](../../../../apps/site/src/StackFooter.tsx#L11-L127)*

### `StackFooter()`

Renders a layout, iterating over `STACK_LINKS`.

*Source: [StackFooter.tsx:129–168](../../../../apps/site/src/StackFooter.tsx#L129-L168)*
