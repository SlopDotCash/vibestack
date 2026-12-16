# everything-dev-fixture.ts

*Source: [packages/create-vibestack/test/everything-dev-fixture.ts](../../../../packages/create-vibestack/test/everything-dev-fixture.ts) · TypeScript · rev `3b490d63a466`*

## Data Shapes & Contracts

### `EverythingDevShellFixture` *(Data Shape)* · [everything-dev-fixture.ts:4–7](../../../../packages/create-vibestack/test/everything-dev-fixture.ts#L4-L7)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **args** | list of text | required, read-only |
| **files** | `Readonly<Record<string, string>>` | required, read-only |

## Behavior

### `loadEverythingDevShellFixture()`

*Returns `EverythingDevShellFixture`.*

Parses `fs.readFileSync(path.join(import.meta.dirname, "fixtures/ev…` as JSON.

*Source: [everything-dev-fixture.ts:9–13](../../../../packages/create-vibestack/test/everything-dev-fixture.ts#L9-L13)*
