# profile.ts

*Source: [packages/vibestack/src/testing/profile.ts](../../../../../packages/vibestack/src/testing/profile.ts) · TypeScript · rev `26ca2773f919`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`TestProfile`** | type | Fixed exploration profiles shared by Vitest and the spec command. `explore` is the seconds Bombadil runs on a page, Chrome's start included. ("normal" or "nightly") | [profile.ts:2](../../../../../packages/vibestack/src/testing/profile.ts#L2) |

## Behavior

### `profiles`

*Returns `Readonly<{ normal: Readonly<{ runs: 1000; seed: 1; explore: 60; }>; nightly: Readonly<{ runs: 20000; seed: 2; explore: 300; }>; }>`.*

Calls `Object.freeze({ normal: Object.freeze({ runs: 1_000, seed: 1, explore: 60 }), nightly: …`.

*Source: [profile.ts:4–7](../../../../../packages/vibestack/src/testing/profile.ts#L4-L7)*

### `profile(name?)`

*Takes optional `name` (`TestProfile`); returns `Readonly<{ runs: 1000; seed: 1; explore: 60; }> | Readonly<{ runs: 20000; seed: 2; explore: 300; }>`.*

Returns the entry for the name in profiles.

*Source: [profile.ts:9](../../../../../packages/vibestack/src/testing/profile.ts#L9)*
