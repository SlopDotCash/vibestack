# links.ts

*Source: [apps/site/src/links.ts](../../../../apps/site/src/links.ts) · TypeScript · rev `3cb6183dc073`*

## Types & Contracts

- **`ThemeChoice`** *(type)* — "light" | "dark" · [links.ts:7](../../../../apps/site/src/links.ts#L7)

## Behavior

### `GITHUB_URL`

*Returns `"https://github.com/lalalune/vibestack"`.*

Computes `GITHUB_URL` as `"https://github.com/lalalune/vibestack"`.

*Source: [links.ts:1](../../../../apps/site/src/links.ts#L1)*

### `SKILL_URL`

*Returns `"https://vibestack.fun/SKILL.md"`.*

Computes `SKILL_URL` as `"https://vibestack.fun/SKILL.md"`.

*Source: [links.ts:2](../../../../apps/site/src/links.ts#L2)*

### `SHAW_URL`

*Returns `"https://x.com/shawmakesmagic"`.*

Computes `SHAW_URL` as `"https://x.com/shawmakesmagic"`.

*Source: [links.ts:3](../../../../apps/site/src/links.ts#L3)*

### `EXPLAINER_ID`

*Returns `"explainer"`.*

Computes `EXPLAINER_ID` as `"explainer"`.

*Source: [links.ts:4](../../../../apps/site/src/links.ts#L4)*

### `EXPLAINER_URL`

*Returns `"https://vibestack.fun/#explainer"`.*

Computes `EXPLAINER_URL` as ``https://vibestack.fun/#${EXPLAINER_ID}``.

*Source: [links.ts:5](../../../../apps/site/src/links.ts#L5)*

### `repositoryFileUrl(path)`

*Takes `path: string`; returns `string`.*

Returns ``${GITHUB_URL}/blob/HEAD/${path}``.

*Source: [links.ts:9](../../../../apps/site/src/links.ts#L9)*
