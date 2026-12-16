# Module Specification: `response.ts`

- **Source:** `packages/vibestack/src/emulate/response.ts` (TypeScript, rev `a0edc2edf867`)
- **Coverage:** 1 explained · 0 partial · 0 opaque (1 declarations)

## Behaviors

### `readBoundedBytes` (exported function)

- **Inputs:** `res: Response`, `maxBodyBytes: number`
- **Contract (declared/inferred):** Asynchronously returns `Promise<Uint8Array<ArrayBuffer>>`

**Execution sequence:**
1. Stores as `declaredHeader`: Calls `res.headers.get("content-length")`.
2. **If** `declaredHeader !== null && declaredHeader.trim() !== ""`:
   1. Stores as `declared`: Calls `Number(declaredHeader)`.
   2. **If** `Number.isFinite(declared) && declared > maxBodyBytes`:
      1. **[Opaque expression]** `void res.body?.cancel().catch(() => undefined)` (`response.ts:L6`).
      2. **Throws** `new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`)`.
3. **If** `!res.body`:
   1. Sets `bytes` to `new Uint8Array(await res.arrayBuffer())`.
   2. **If** `bytes.byteLength > maxBodyBytes`:
      1. **Throws** `new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`)`.
   3. Returns `bytes`.
4. Stores as `reader`: Calls `res.body.getReader()`.
5. Sets `chunks` to `[]`.
6. Sets `total` to `0`.
7. **Ensures cleanup afterwards** around:
   1. **Loops (while)** over `true`:
      1. Stores as `{ done, value }`: Awaits `reader.read()`.
      2. **If** `done`:
         1. **[Opaque expression]** `break;` (`response.ts:L23`).
      3. **If** `!value || value.byteLength === 0`:
         1. **[Opaque expression]** `continue;` (`response.ts:L24`).
      4. Mutates state: total += value.byteLength.
      5. **If** `total > maxBodyBytes`:
         1. Awaits `reader.cancel().catch(() => undefined)`.
         2. **Throws** `new Error(`Response body exceeds maximum size (${maxBodyBytes} bytes)`)`.
      6. Calls `chunks.push(value)`.
   **Always afterwards (finally):**
      1. Calls `reader.releaseLock()`.
8. Sets `bytes` to `new Uint8Array(total)`.
9. Sets `offset` to `0`.
10. **Loops (for-of)** over `const chunk of chunks`:
   1. Mutates state: Stores `chunk` → `offset` in `bytes`.
   2. Mutates state: offset += chunk.byteLength.
11. Returns `bytes`.

<details>
<summary>Details & Provenance (`response.ts:L1-L42`, status: explained)</summary>

- Raw return type: `Promise<Uint8Array<ArrayBuffer>>`
- Source span: `packages/vibestack/src/emulate/response.ts:1-42` (offsets `0..1439`, hash `82f63bd441d6`)

</details>
