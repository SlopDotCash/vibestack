# Module Specification: `echo.vibe`

- **Source:** `template/apps/app/src/echo.vibe` (VibeLang (`.vibe` pre-lowering), rev `76d796b66d86`)
- **Coverage:** 4 explained · 0 partial · 0 opaque (4 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| schema | `Answer` | `readonly id: number; readonly reply: string` | `echo.vibe:L4` |

## Behaviors

### `request` (effect_function)

- **Inputs:** `id: number`
- **Contract (declared/inferred):** Returns `any`; no typed Effect failures

**Execution sequence:**
1. Stores as `client`: Calls `HttpClient.filterStatusOk(try HttpClient.HttpClient)`.
2. Stores as `response`: Runs `client.get(`/echo/${id}.json`)`.
3. Stores as `answer`: Runs `Schema.decodeUnknownEffect(Answer)(try response.json)`.
4. Returns `answer.id === id && answer.reply !== "" ? answer.reply : undefined`.

<details>
<summary>Details & Provenance (`echo.vibe:L6-L11`, status: explained)</summary>

- Raw Effect type: `Effect<any, never, never>`
- Source span: `template/apps/app/src/echo.vibe:6-11` (offsets `211..518`, hash `115e3e18c68e`)

</details>

### `hear` (function)

- **Inputs:** `sent: Echo`, `reply: string`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `previous` to `opaque.reply`.
2. **Ensures cleanup afterwards** around:
   1. Mutates state: opaque.reply = () => reply.
   2. Returns result of: Calls `step(sent, { type: "deliver", i: 0 })`.
   **Always afterwards (finally):**
      1. Mutates state: opaque.reply = previous.

<details>
<summary>Details & Provenance (`echo.vibe:L13-L21`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/apps/app/src/echo.vibe:13-21` (offsets `520..730`, hash `2318ede28c56`)

</details>

### `hearBack` (exported effect_function)

- **Inputs:** `name: string`, `previous?: Echo`
- **Contract (declared/inferred):** Returns `any`; may fail with `any`; requires `any`

**Execution sequence:**
1. Stores as `options`: Calls `Layer.succeed(FetchHttpClient.RequestInit, { credentials: "omit", referrerPolicy: "no-r…`.
2. Stores as `$c`: Runs `Effect.provide([machine(previous), FetchHttpClient.layer, options])($gen(function* () {…`.
3. Returns result of: Calls `$unboxed($c)`.

<details>
<summary>Details & Provenance (`echo.vibe:L23-L41`, status: explained)</summary>

- Raw Effect type: `Effect<any, any, any>`
- Source span: `template/apps/app/src/echo.vibe:23-41` (offsets `732..1593`, hash `0c8653126a82`)

</details>
