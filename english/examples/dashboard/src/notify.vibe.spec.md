# notify.vibe

*Source: [examples/dashboard/src/notify.vibe](../../../../examples/dashboard/src/notify.vibe) · VibeLang · rev `6fe955843b0b`*

## Overview

```mermaid
flowchart LR
    messages["messages"]
    line["line"]
    deliverOne["deliverOne"]
    Undelivered["Undelivered (error)"]
    pass["pass"]
    Chat[("Chat")]
    messages --> line
    deliverOne --> Undelivered
    pass --> Chat
    pass --> messages
    pass --> deliverOne
```

## Data Shapes & Contracts

### `Message` *(Data Shape)* · [notify.vibe:7](../../../../examples/dashboard/src/notify.vibe#L7)

| Field | Type | Notes |
| :--- | :--- | :--- |
| **to** | text | required |
| **handle** | text | required |
| **text** | text | required |

### Services

| Service | Purpose / Operations | Source |
| :--- | :--- | :--- |
| **`Chat`** | `post(handle: string, text: string): void!Undelivered` | [notify.vibe:35–37](../../../../examples/dashboard/src/notify.vibe#L35-L37) |

### Errors

| Error | Details / Payload | Source |
| :--- | :--- | :--- |
| **`Undelivered`** | payload `{ handle: string; cause: unknown; retryAfterSeconds?: number }` | [notify.vibe:33](../../../../examples/dashboard/src/notify.vibe#L33) |

## Behavior

### `line(n)`

spec/kernel.md, "Story: Owners hear about an edit once it has settled"; spec/kernel.md, "Story: A due date is reminded about once"

*Takes `n` (`Note`); returns text.*

```mermaid
flowchart TD
    s1(["line"])
    s2["void n.kind"]
    s1 --> s2
    s3{"n is an Update?"}
    s2 --> s3
    s4["Return ✎ #${n.task} changed"]
    s3 -- "Yes" --> s4
    s5{"n is a Soon?"}
    s3 --> s5
    s6["Return ⏳ #${n.task} due day ${n.version}"]
    s5 -- "Yes" --> s6
    s7{"n is a Today?"}
    s5 --> s7
    s8["Return ⚠ #${n.task} due today"]
    s7 -- "Yes" --> s8
```

Returns ``✎ #${n.task} changed`` if `n` is an Update, returns ``⏳ #${n.task} due day ${n.version}`` if `n` is a Soon, and returns ``⚠ #${n.task} due today`` if `n` is a Today.

*Source: [notify.vibe:10–14](../../../../examples/dashboard/src/notify.vibe#L10-L14)*

### `messages(notes, handles)`

One message per person with a chat handle, in the order people first appear.

*Takes `notes` (list of `Note`) and `handles` (map from text to text); returns list of `Message`.*

```mermaid
flowchart TD
    s1(["messages"])
    s2["Set by person"]
    s1 --> s2
    s3["For each n in notes"]
    s2 --> s3
    s4["Maps each item of [...byPerson] (([to, lines]…"]
    s3 --> s4
```

- Sets the by person to `new Map<string, string[]>()`.
- Walks through each `n` in the notes:
  - When `Object.hasOwn(handles, n.to)`:
    - Looks up its to in the by person.
    - When the list is missing:
      - Updates the list to an empty list.
      - Saves its to in the by person.
    - Appends `line(n)` to the list.
- Transforms each item of `[...byPerson]`.

*Source: [notify.vibe:19–31](../../../../examples/dashboard/src/notify.vibe#L19-L31)*

### `deliverOne(chat, m)`

*Takes `chat` (`Chat.Shape`) and `m` (`Message`); returns yes/no flag.*

- For let attempt = 0; attempt <= MAX_RETRIES; attempt += 1:
  - Tries to run `$gen(function* () { const $topic = chat.post(m.handle, m.text); return as($topic, undef…`; if that fails, returns `Effect.succeed(((e) => (() => { void e; { if (e is Undelivered) { return e; } } return $noMatch(e); })(…`.
  - Returns true if the failed is missing.
  - When the attempt is below the maximum retries (`MAX_RETRIES`):
    - Sets the raw seconds to the failed's retry after seconds.
    - Sets the seconds to whether the raw seconds is a number and the raw seconds is finite and the raw seconds exceeds `0 ? M…`.
    - Waits `${seconds} seconds`.
- Returns false.

*Source: [notify.vibe:39–60](../../../../examples/dashboard/src/notify.vibe#L39-L60)*

### `pass(handles)`

*Takes `handles` (map from text to text); returns list of `Message`; can fail with `Rejected`.*

```mermaid
flowchart TD
    s1(["pass"])
    s2["Acquires service Machine"]
    s1 --> s2
    s3["Acquires service Chat"]
    s2 --> s3
    s4["tracker.send({ type: notify }, signedIn(notif…"]
    s3 --> s4
    s5["messages(out, handles)"]
    s4 --> s5
    s6["For each item of outgoing"]
    s5 --> s6
    s7["Set undelivered"]
    s6 --> s7
    s8["For let i = 0; i outgoing.length; i += 1"]
    s7 --> s8
    s9(["Return undelivered"])
    s8 --> s9
```

- Obtains the `Machine` service.
- Obtains the `Chat` service.
- Runs `tracker.send({ type: "notify" }, signedIn("notifier"))`.
- Calls `messages(out, handles)` (One message per person with a chat handle, in the order people first appear.).
- For each item of outgoing:
  - Reads `(m) => deliverOne(chat, m)`.
- Sets the undelivered to an empty list.
- For let i = 0; i < outgoing.length; i += 1:
  - If `!results[i]`, appends `outgoing[i]!` to the undelivered.
- Returns the undelivered.

*Source: [notify.vibe:60–72](../../../../examples/dashboard/src/notify.vibe#L60-L72)*
