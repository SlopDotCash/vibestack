# links.ts

*Source: [apps/site/src/links.ts](../../../../apps/site/src/links.ts) · TypeScript · rev `3cb6183dc073`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`ThemeChoice`** | type | "light" or "dark" | [links.ts:7](../../../../apps/site/src/links.ts#L7) |

## Behavior

### `GITHUB_URL`

*Returns `"https://github.com/lalalune/vibestack"`.*

Sets the github URL (`GITHUB_URL`) to "https://github.com/lalalune/vibestack".

*Source: [links.ts:1](../../../../apps/site/src/links.ts#L1)*

### `SKILL_URL`

*Returns `"https://vibestack.fun/SKILL.md"`.*

Sets the skill URL (`SKILL_URL`) to "https://vibestack.fun/SKILL.md".

*Source: [links.ts:2](../../../../apps/site/src/links.ts#L2)*

### `SHAW_URL`

*Returns `"https://x.com/shawmakesmagic"`.*

Sets the shaw URL (`SHAW_URL`) to "https://x.com/shawmakesmagic".

*Source: [links.ts:3](../../../../apps/site/src/links.ts#L3)*

### `EXPLAINER_ID`

*Returns `"explainer"`.*

Sets the explainer ID (`EXPLAINER_ID`) to "explainer".

*Source: [links.ts:4](../../../../apps/site/src/links.ts#L4)*

### `EXPLAINER_URL`

*Returns `"https://vibestack.fun/#explainer"`.*

Sets the explainer URL (`EXPLAINER_URL`) to ``https://vibestack.fun/#${EXPLAINER_ID}``.

*Source: [links.ts:5](../../../../apps/site/src/links.ts#L5)*

### `repositoryFileUrl(path)`

*Takes `path` (text); returns text.*

Returns ``${GITHUB_URL}/blob/HEAD/${path}``.

*Source: [links.ts:9](../../../../apps/site/src/links.ts#L9)*
