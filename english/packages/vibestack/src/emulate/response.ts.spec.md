# response.ts

*Source: [packages/vibestack/src/emulate/response.ts](../../../../../packages/vibestack/src/emulate/response.ts) · TypeScript · rev `a0edc2edf867`*

## Behavior

### `readBoundedBytes(res, maxBodyBytes)`

*Takes `res` (`Response`) and `maxBodyBytes` (`number`); asynchronously returns `Promise<Uint8Array<ArrayBuffer>>`.*

- Calls `res.headers.get("content-length")`.
- When the declared header is set and `declaredHeader.trim()` is not "":
  - Parses the declared header as a number.
  - When the declared is a valid number exceeding the maximum body bytes:
    - Reads `void res.body?.cancel().catch(() => undefined)`.
    - Throws an error (`Response body exceeds maximum size (${maxBodyBytes} bytes)`).
- When the response's body is missing:
  - Sets the bytes to `new Uint8Array(await res.arrayBuffer())`.
  - Throws an error (`Response body exceeds maximum size (${maxBodyBytes} bytes)`) if the bytes' byte length exceeds the maximum body bytes.
  - Returns the bytes.
- Calls `res.body.getReader()`.
- Sets the chunks to an empty list.
- Sets the total to 0.
- Runs with guaranteed cleanup:
  - While true exists:
    - Awaits `reader.read()`.
    - If the done exists, exits the loop.
    - When the value exists or the value's byte length is 0:
      - Updates `total += value.byteLength`.
      - When the total exceeds the maximum body bytes:
        - Awaits `reader.cancel().catch(() => undefined)`.
        - Throws an error (`Response body exceeds maximum size (${maxBodyBytes} bytes)`).
      - Appends the value to the chunks.
  Always afterwards: calls `reader.releaseLock()`.
- Sets the bytes to `new Uint8Array(total)`.
- Sets the offset to 0.
- Walks through each chunk in the chunks:
  - Saves the chunk in the bytes.
  - Updates `offset += chunk.byteLength`.
- Returns the bytes.

*Source: [response.ts:1–42](../../../../../packages/vibestack/src/emulate/response.ts#L1-L42)*
