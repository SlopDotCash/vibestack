# echo.vibe

*Source: [template/apps/app/src/echo.vibe](../../../../../template/apps/app/src/echo.vibe) · VibeLang · rev `76d796b66d86`*

## Data Shapes & Contracts

### Type Definitions

| Name | Kind | Definition | Source |
| :--- | :--- | :--- | :--- |
| **`Answer`** | schema | ``readonly id: number; readonly reply: string`` | [echo.vibe:4](../../../../../template/apps/app/src/echo.vibe#L4) |

## Behavior

### `request(id)`

*Takes `id` (number).*

Calls `HttpClient.filterStatusOk(try HttpClient.HttpClient)`, runs `client.get(`/echo/${id}.json`)`, runs `Schema.decodeUnknownEffect(Answer)(try response.json)`, and returns whether the answer's ID is the ID and the answer's reply is not `"" ? answer.reply : undefined`.

*Source: [echo.vibe:6–11](../../../../../template/apps/app/src/echo.vibe#L6-L11)*

### `hear(sent, reply)`

*Takes `sent` (`Echo`) and `reply` (text).*

- Sets the previous to the opaque's reply.
- Runs with guaranteed cleanup:
  - Updates `opaque.reply = () => reply`.
  - Delegates to `step(sent, { type: "deliver", i: 0 })`.
  Always afterwards: updates `opaque.reply = previous`.

*Source: [echo.vibe:13–21](../../../../../template/apps/app/src/echo.vibe#L13-L21)*

### `hearBack(name, previous?)`

*Takes `name` (text) and optional `previous` (`Echo`).*

Calls `Layer.succeed(FetchHttpClient.RequestInit, { credentials: "omit", referrerPolicy: "no-r…`, runs `Effect.provide([machine(previous), FetchHttpClient.layer, options])($gen(function* () {…`, and delegates to `$unboxed($c)`.

*Source: [echo.vibe:23–41](../../../../../template/apps/app/src/echo.vibe#L23-L41)*
