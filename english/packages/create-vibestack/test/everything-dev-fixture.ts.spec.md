# everything-dev-fixture.ts

*Source: [packages/create-vibestack/test/everything-dev-fixture.ts](../../../../packages/create-vibestack/test/everything-dev-fixture.ts) · TypeScript · rev `3b490d63a466`*

## Types & Contracts

- **`EverythingDevShellFixture`** *(interface)* — readonly `args: readonly string[]`, readonly `files: Readonly<Record<string, string>>` · [everything-dev-fixture.ts:4–7](../../../../packages/create-vibestack/test/everything-dev-fixture.ts#L4-L7)

## Behavior

### `loadEverythingDevShellFixture()`

*Returns `EverythingDevShellFixture`.*

Returns the result of `JSON.parse( fs.readFileSync(path.join(import.meta.dirname, "fixtures/everything-dev-she…`.

*Source: [everything-dev-fixture.ts:9–13](../../../../packages/create-vibestack/test/everything-dev-fixture.ts#L9-L13)*
