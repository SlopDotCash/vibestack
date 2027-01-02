import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact translation-infra-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "12345678-1234-1234-1234-123456789abc:fx",
      "t1." + "abcdefghij0123456789".repeat(2) + "." + "abcdefghij0123456789".repeat(2),
      "SU" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".repeat(2),
      "AQB" + "abcdefghij0123456789".repeat(2) + "==",
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "deepl-auth-key" },
    ]);
    expect(redactStringSecrets("t1.short")).toBe("t1.short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
