# echo.vibe

*Source: [template/apps/app/src/echo.vibe](../../../../../template/apps/app/src/echo.vibe) · VibeLang · rev `76d796b66d86`*

## Types & Contracts

- **`Answer`** *(schema)* — `readonly id: number; readonly reply: string` · [echo.vibe:4](../../../../../template/apps/app/src/echo.vibe#L4)

## Behavior

### `request(id)`

*Takes `id` (`number`).*

Calls `HttpClient.filterStatusOk(try HttpClient.HttpClient)` (as `client`), runs `client.get(`/echo/${id}.json`)` (as `response`), runs `Schema.decodeUnknownEffect(Answer)(try response.json)` (as `answer`), and returns `answer.id === id && answer.reply !== "" ? answer.reply : undefined`.

*Source: [echo.vibe:6–11](../../../../../template/apps/app/src/echo.vibe#L6-L11)*

### `hear(sent, reply)`

*Takes `sent` (`Echo`) and `reply` (`string`).*

- Sets `previous` to `opaque.reply`.
- **Runs with guaranteed cleanup:**
  - Updates `opaque.reply = () => reply`.
  - Returns the result of `step(sent, { type: "deliver", i: 0 })`.
  **Always afterwards:** updates `opaque.reply = previous`.

*Source: [echo.vibe:13–21](../../../../../template/apps/app/src/echo.vibe#L13-L21)*

### `hearBack(name, previous?)`

*Takes `name` (`string`) and optional `previous` (`Echo`).*

Calls `Layer.succeed(FetchHttpClient.RequestInit, { credentials: "omit", referrerPolicy: "no-r…` (as `options`), runs `Effect.provide([machine(previous), FetchHttpClient.layer, options])($gen(function* () {…` (as `$c`), and returns the result of `$unboxed($c)`.

*Source: [echo.vibe:23–41](../../../../../template/apps/app/src/echo.vibe#L23-L41)*
