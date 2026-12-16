# response.ts

*Source: [packages/vibestack/src/emulate/response.ts](../../../../../packages/vibestack/src/emulate/response.ts) · TypeScript · rev `a0edc2edf867`*

## Behavior

### `readBoundedBytes(res, maxBodyBytes)`

*Takes `res: Response`, `maxBodyBytes: number`; asynchronously returns `Promise<Uint8Array<ArrayBuffer>>`.*

- Calls `res.headers.get("content-length")` (as `declaredHeader`).
- **If** `declaredHeader` is not null and `declaredHeader.trim()` is not "":
  - Calls `Number(declaredHeader)` (as `declared`).
  - **If** `declared` is a finite number and `declared` exceeds `maxBodyBytes`:
    - Reads `void res.body?.cancel().catch(() => undefined)`.
    - Throws `Error`.
- **If** `res.body` is missing or false:
  - Computes `bytes` as `new Uint8Array(await res.arrayBuffer())`.
  - Throws `Error` if `bytes.byteLength` exceeds `maxBodyBytes`.
  - Returns `bytes`.
- Calls `res.body.getReader()` (as `reader`).
- Computes `chunks` as `[]`.
- Computes `total` as `0`.
- **Runs with guaranteed cleanup:**
  - **For true:**
    - Awaits `reader.read()` (as `{ done, value }`).
    - If `done`, reads `break;`.
    - If `value` is missing or false or `value.byteLength` is `0`, reads `continue;`.
    - Updates `total += value.byteLength`.
    - **If** `total` exceeds `maxBodyBytes`:
      - Awaits `reader.cancel().catch(() => undefined)`.
      - Throws `Error`.
    - Calls `chunks.push(value)`.
  **Always afterwards:** calls `reader.releaseLock()`.
- Computes `bytes` as `new Uint8Array(total)`.
- Computes `offset` as `0`.
- **For const chunk of chunks:**
  - Saves `chunk` in `bytes`.
  - Updates `offset += chunk.byteLength`.
- Returns `bytes`.

*Source: [response.ts:1–42](../../../../../packages/vibestack/src/emulate/response.ts#L1-L42)*
