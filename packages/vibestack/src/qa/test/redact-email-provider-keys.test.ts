import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact email-provider-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "key-" + "abcdef0123456789".repeat(2),
      "xkeysib-" + "abcdef0123456789".repeat(4),
      "abcdef0123456789".repeat(2) + "-us14",
      "re_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "mailgun-key" },
    ]);
    expect(redactStringSecrets("key-short")).toBe("key-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
