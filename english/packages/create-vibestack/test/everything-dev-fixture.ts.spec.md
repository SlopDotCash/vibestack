# Module Specification: `everything-dev-fixture.ts`

- **Source:** `packages/create-vibestack/test/everything-dev-fixture.ts` (TypeScript, rev `3b490d63a466`)
- **Coverage:** 2 explained · 0 partial · 0 opaque (2 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| interface | `EverythingDevShellFixture` | readonly `args: readonly string[]`, readonly `files: Readonly<Record<string, string>>` | `everything-dev-fixture.ts:L4-L7` |

## Behaviors

### `loadEverythingDevShellFixture` (exported function)

- **Contract (declared/inferred):** Returns `EverythingDevShellFixture`

**Execution sequence:**
1. Returns result of: Calls `JSON.parse( fs.readFileSync(path.join(import.meta.dirname, "fixtures/everything-dev-she…`.

<details>
<summary>Details & Provenance (`everything-dev-fixture.ts:L9-L13`, status: explained)</summary>

- Raw return type: `EverythingDevShellFixture`
- Source span: `packages/create-vibestack/test/everything-dev-fixture.ts:9-13` (offsets `186..418`, hash `d6219e6266aa`)

</details>
