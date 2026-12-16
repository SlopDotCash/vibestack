# notify.vibe

*Source: [examples/dashboard/src/notify.vibe](../../../../examples/dashboard/src/notify.vibe) · VibeLang · rev `6fe955843b0b`*

## Types & Contracts

- **`Undelivered`** *(error)* — payload `{ handle: string; cause: unknown; retryAfterSeconds?: number }` · [notify.vibe:33](../../../../examples/dashboard/src/notify.vibe#L33)
- **`Chat`** *(service)* — `post(handle: string, text: string): void!Undelivered` · [notify.vibe:35–37](../../../../examples/dashboard/src/notify.vibe#L35-L37)
- **`Message`** *(interface)* — `to: string`, `handle: string`, `text: string` · [notify.vibe:7](../../../../examples/dashboard/src/notify.vibe#L7)

## Behavior

### `line(n)`

spec/kernel.md, "Story: Owners hear about an edit once it has settled"; spec/kernel.md, "Story: A due date is reminded about once"

*Takes `n` (`Note`); returns `string`.*

Reads `void n.kind`, returns ``✎ #${n.task} changed`` if `n.kind` is "Update", returns ``⏳ #${n.task} due day ${n.version}`` if `n.kind` is "Soon", and returns ``⚠ #${n.task} due today`` if `n.kind` is "Today".

*Source: [notify.vibe:10–14](../../../../examples/dashboard/src/notify.vibe#L10-L14)*

### `messages(notes, handles)`

One message per person with a chat handle, in the order people first appear.

*Takes `notes` (`Note[]`) and `handles` (`Record<string, string>`); returns `Message[]`.*

- Sets `byPerson` to `new Map<string, string[]>()`.
- **For each `n` in `notes`:**
  - If `!Object.hasOwn(handles, n.to)`, skips to the next iteration.
  - Calls `byPerson.get(n.to)` (as `list`).
  - **If** `list` is missing or false:
    - Updates `list = []`.
    - Saves `n.to` in `byPerson`.
  - Appends `line(n)` to `list`.
- Returns the result of `[...byPerson].map(([to, lines]) => ({ to, handle: handles[to]!, text: lines.join("\n") …`.

*Source: [notify.vibe:19–31](../../../../examples/dashboard/src/notify.vibe#L19-L31)*

### `deliverOne(chat, m)`

*Takes `chat` (`Chat.Shape`) and `m` (`Message`); returns `boolean`.*

- **For let attempt = 0; attempt <= MAX_RETRIES; attempt += 1:**
  - Tries to run `$gen(function* () { const $topic = chat.post(m.handle, m.text); return as($topic, undef…` (as `failed`); if that fails, returns `Effect.succeed(((e) => (() => { void e; { if (e is Undelivered) { return e; } } return $noMatch(e); })(…`.
  - Returns `true` if `failed` is missing.
  - **If** `attempt` is below `MAX_RETRIES`:
    - Sets `rawSeconds` to `failed.retryAfterSeconds`.
    - Sets `seconds` to `typeof rawSeconds === "number" && Number.isFinite(rawSeconds) && rawSeconds > 0 ? M…`.
    - Waits `${seconds} seconds`.
- Returns `false`.

*Source: [notify.vibe:39–60](../../../../examples/dashboard/src/notify.vibe#L39-L60)*

### `pass(handles)`

*Takes `handles` (`Record<string, string>`); returns `Message[]`; can fail with `Rejected`.*

- Gets the `Machine` service (as `tracker`).
- Gets the `Chat` service (as `chat`).
- Runs `tracker.send({ type: "notify" }, signedIn("notifier"))` (as `{ out }`).
- Calls `messages(out, handles)` — One message per person with a chat handle, in the order people first appear. (as `outgoing`).
- **For each item of outgoing:**
  - Reads `(m) => deliverOne(chat, m)`.
- Sets `undelivered` to `[]`.
- **For let i = 0; i < outgoing.length; i += 1:**
  - If `!results[i]`, appends `outgoing[i]!` to `undelivered`.
- Returns `undelivered`.

*Source: [notify.vibe:60–72](../../../../examples/dashboard/src/notify.vibe#L60-L72)*
