# Module Specification: `app.ts`

- **Source:** `template/apps/app/test/drivers/app.ts` (TypeScript, rev `6dfe8a210b31`)
- **Coverage:** 7 explained · 0 partial · 0 opaque (7 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| service | `Said` | extends Context.Service<Said, Ref.Ref<Greeted["out"]>>()("Said") | `app.ts:L11` |

## Behaviors

### `saidLayer` (layer)

- **Contract (declared/inferred):** Provides `Said`

**Execution sequence:**
1. Calls `Layer.effect(Said, Ref.make<Greeted["out"]>([]))`.

<details>
<summary>Details & Provenance (`app.ts:L12`, status: explained)</summary>

- Raw Effect type: `Layer.Layer<Said, never, never>`
- Source span: `template/apps/app/test/drivers/app.ts:12-12` (offsets `666..733`, hash `b911c58592cf`)

</details>

### `refused` (effect_function)

- **Contract (declared/inferred):** Returns `"refused"`; no typed Effect failures; requires `Said`

**Execution sequence:**
1. Returns result of: Runs Said.use((said) => Ref.set(said, [])) then applies Effect.as("refused" as const).

<details>
<summary>Details & Provenance (`app.ts:L14`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<"refused", never, Said>`
- Source span: `template/apps/app/test/drivers/app.ts:14-14` (offsets `735..831`, hash `493be7bb87b8`)

</details>

### `receive` (function)

- **Author intent (jsdoc):** What the shell did with `input` from `by`: a refusal by the rules or the decoder is "refused", any other failure stays one.
- **Inputs:** `_key: string`, `input: unknown`, `by?: unknown`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Returns result of: Runs (by === "Linked" ? linked : typed)(input) then applies Effect.flatMap(({ out }) => Said.use((said) => Ref.set(said, ou… → Effect.catchTags({ Rejected: refused, NotAnEvent: refused }).

<details>
<summary>Details & Provenance (`app.ts:L16-L20`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/drivers/app.ts:16-20` (offsets `963..1257`, hash `d71304579b29`)

</details>

### `observe` (effect_function)

- **Author intent (jsdoc):** The greeter as stored; nothing is stored until someone is greeted.
- **Contract (declared/inferred):** Returns `any`; may fail with `KeyValueStore.KeyValueStoreError`; requires `KeyValueStore.KeyValueStore`

**Execution sequence:**
1. Returns result of: Calls `Effect.map(KeyValueStore.KeyValueStore.use((store) => store.get("greeter")), (found) =>…`.

<details>
<summary>Details & Provenance (`app.ts:L23`, status: explained)</summary>

- Raw Effect type: `Effect.Effect<any, KeyValueStore.KeyValueStoreError, KeyValueStore.KeyValueStore>`
- Source span: `template/apps/app/test/drivers/app.ts:23-23` (offsets `1333..1502`, hash `ff518a9108b6`)

</details>

### `driver` (exported value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `driver`: Calls `effectDriver<Event, Greeter | null, Machine | KeyValueStore.KeyValueStore | Said, unkno…`.

<details>
<summary>Details & Provenance (`app.ts:L25-L28`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/test/drivers/app.ts:25-28` (offsets `1504..1801`, hash `47c09c8bed94`)

</details>

### `options` (exported value)

- **Author intent (jsdoc):** One greeter, so one key; the initial greeter is the empty store.
- **Contract (declared/inferred):** Returns `Options<any>`

**Execution sequence:**
1. Sets `options` to `{ keys: ["greeter"], view: (g) => g.count === 0 ? null : g }`.

<details>
<summary>Details & Provenance (`app.ts:L31`, status: explained)</summary>

- Raw return type: `Options<any>`
- Source span: `template/apps/app/test/drivers/app.ts:31-31` (offsets `1875..1984`, hash `de034b7d967d`)

</details>
