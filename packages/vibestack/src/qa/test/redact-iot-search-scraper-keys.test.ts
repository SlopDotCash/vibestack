import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact iot-search-scraper-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "aio_" + "abcdefghij0123456789".repeat(2),
      "BSA" + "abcdefghij0123456789".repeat(2),
      "scp-live-" + "abcdef0123456789".repeat(2),
      "CAP-" + "ABCDEF0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "adafruit-io-key" },
    ]);
    expect(redactStringSecrets("aio_short")).toBe("aio_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
