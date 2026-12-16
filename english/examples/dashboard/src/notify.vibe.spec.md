# Module Specification: `notify.vibe`

- **Source:** `examples/dashboard/src/notify.vibe` (VibeLang (`.vibe` pre-lowering), rev `6fe955843b0b`)
- **Coverage:** 6 explained · 1 partial · 0 opaque (7 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export error | `Undelivered` | payload `{ handle: string; cause: unknown; retryAfterSeconds?: number }` | `notify.vibe:L33` |
| export service | `Chat` | `post(handle: string, text: string): void!Undelivered` | `notify.vibe:L35-L37` |
| export interface | `Message` | `to: string`, `handle: string`, `text: string` | `notify.vibe:L7` |

## Behaviors

### `line` (function)

- **Author intent (comment):** spec/kernel.md, "Story: Owners hear about an edit once it has settled"; spec/kernel.md, "Story: A due date is reminded about once"
- **Inputs:** `n: Note`
- **Contract (declared/inferred):** Returns `string`

**Execution sequence:**
1. **[Opaque expression]** `void n.kind` (`notify.vibe:L1-L11`).
2. **If** `n.kind === "Update"`:
   1. Returns ``✎ #${n.task} changed``.
3. **If** `n.kind === "Soon"`:
   1. Returns ``⏳ #${n.task} due day ${n.version}``.
4. **If** `n.kind === "Today"`:
   1. Returns ``⚠ #${n.task} due today``.
5. Returns result of: Calls `$noMatch(n.kind)`.

<details>
<summary>Details & Provenance (`notify.vibe:L10-L14`, status: partial)</summary>

- Raw return type: `string`
- Source span: `examples/dashboard/src/notify.vibe:10-14` (offsets `692..870`, hash `4865545018e6`)

</details>

### `messages` (exported function)

- **Author intent (jsdoc):** One message per person with a chat handle, in the order people first appear.
- **Inputs:** `notes: Note[]`, `handles: Record<string, string>`
- **Contract (declared/inferred):** Returns `Message[]`

**Execution sequence:**
1. Sets `byPerson` to `new Map<string, string[]>()`.
2. **Loops (for-of)** over `const n of notes`:
   1. **If** `!Object.hasOwn(handles, n.to)`:
      1. **[Opaque expression]** `continue` (`notify.vibe:L22`).
   2. Stores as `list`: Calls `byPerson.get(n.to)`.
   3. **If** `!list`:
      1. Mutates state: list = [].
      2. Mutates state: Stores `n.to` → `list` in `byPerson`.
   4. Calls `list.push(line(n))`.
3. Returns result of: Calls `[...byPerson].map(([to, lines]) => ({ to, handle: handles[to]!, text: lines.join("\n") …`.

<details>
<summary>Details & Provenance (`notify.vibe:L19-L31`, status: explained)</summary>

- Raw return type: `Message[]`
- Source span: `examples/dashboard/src/notify.vibe:19-31` (offsets `983..1423`, hash `194ff3b8acc7`)

</details>

### `deliverOne` (effect_function)

- **Inputs:** `chat: Chat.Shape`, `m: Message`
- **Contract (declared/inferred):** Returns `boolean`; no typed Effect failures

**Execution sequence:**
1. **Loops (for)** over `let attempt = 0; attempt <= MAX_RETRIES; attempt += 1`:
   1. Stores as `failed`: **Runs protected scope** with failure handling:
      1. Runs `$gen(function* () { const $topic = chat.post(m.handle, m.text); return as($topic, undef…`.
      **On failure** (`any failure`): handles via `($catchError => Effect.succeed(((e) => (() => { void e; { if (e is Undelivered) { return e; } } return $noMatch(e); })(…`.
   2. **If** `failed === undefined`:
      1. Returns `true`.
   3. **If** `attempt < MAX_RETRIES`:
      1. Sets `rawSeconds` to `failed.retryAfterSeconds`.
      2. Sets `seconds` to `typeof rawSeconds === "number" && Number.isFinite(rawSeconds) && rawSeconds > 0 ? M…`.
      3. Waits for `${seconds} seconds`.
2. Returns `false`.

<details>
<summary>Details & Provenance (`notify.vibe:L39-L60`, status: explained)</summary>

- Raw Effect type: `Effect<boolean, never, never>`
- Source span: `examples/dashboard/src/notify.vibe:39-60` (offsets `1597..2326`, hash `c5a569945043`)

</details>

### `pass` (exported effect_function)

- **Inputs:** `handles: Record<string, string>`
- **Contract (declared/inferred):** Returns `Message[]`; may fail with `Rejected`; requires `any`

**Execution sequence:**
1. Stores as `tracker`: Acquires service `Machine`.
2. Stores as `chat`: Acquires service `Chat`.
3. Stores as `{ out }`: Runs `tracker.send({ type: "notify" }, signedIn("notifier"))`.
4. Stores as `outgoing`: Calls `messages(out, handles)`. *(callee intent: One message per person with a chat handle, in the order people first appear.)*
5. **Loops (forEach)** over `each item of outgoing`:
   1. **[Opaque expression]** `(m) => deliverOne(chat, m)` (`notify.vibe:L65`).
6. Sets `undelivered` to `[]`.
7. **Loops (for)** over `let i = 0; i < outgoing.length; i += 1`:
   1. **If** `!results[i]`:
      1. Calls `undelivered.push(outgoing[i]!)`.
8. Returns `undelivered`.

<details>
<summary>Details & Provenance (`notify.vibe:L60-L72`, status: explained)</summary>

- Raw Effect type: `Effect<Message[], Rejected, any>`
- Source span: `examples/dashboard/src/notify.vibe:60-72` (offsets `2328..2858`, hash `b62ac336a5ec`)

</details>
