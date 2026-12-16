# response.ts

*Source: [packages/vibestack/src/emulate/response.ts](../../../../../packages/vibestack/src/emulate/response.ts) · TypeScript · rev `a0edc2edf867`*

## Behavior

### `readBoundedBytes(res, maxBodyBytes)`

*Takes `res` (`Response`) and `maxBodyBytes` (number); asynchronously returns `Uint8Array<ArrayBuffer>`.*

```mermaid
flowchart TD
    s1(["readBoundedBytes"])
    s2["res.headers.get(content-length)"]
    s1 --> s2
    s3{"the declared header is set and declaredHead…?"}
    s2 --> s3
    s4["Number(declaredHeader)"]
    s3 -- "Yes" --> s4
    s5{"the response's body is missing?"}
    s3 --> s5
    s6["Handle branch"]
    s5 -- "Yes" --> s6
    s7["res.body.getReader()"]
    s5 --> s7
    s8["Set chunks"]
    s7 --> s8
    s9["Set total"]
    s8 --> s9
    s10["Guaranteed cleanup block"]
    s9 --> s10
    s11["Set bytes"]
    s10 --> s11
    s12["Set offset"]
    s11 --> s12
    s13["For each chunk in chunks"]
    s12 --> s13
    s14(["Return bytes"])
    s13 --> s14
```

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
