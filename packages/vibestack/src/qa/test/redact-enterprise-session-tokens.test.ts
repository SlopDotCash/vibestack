import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact enterprise-session-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "12345~" + "abcdefghij0123456789".repeat(2),
      "d2pat_" + "abcdefghij0123456789".repeat(2),
      "1000." + "ABCDEFGHIJ0123456789".repeat(2) + "." + "ABCDEFGHIJ0123456789".repeat(2),
      "00DABCDEFGHIJ123456!" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "canvas-access-token" },
    ]);
    expect(redactStringSecrets("d2pat_short")).toBe("d2pat_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
