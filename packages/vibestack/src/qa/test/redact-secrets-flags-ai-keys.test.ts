import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact secrets-flags-ai-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "st." + "abcdef0123456789".repeat(2) + "." + "abcdefghij0123456789" + "." + "abcdef0123456789",
      "ser." + "abcdefghij0123456789".repeat(2),
      "pa-" + "abcdefghij0123456789".repeat(2),
      "ck-" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "infisical-token" },
    ]);
    expect(redactStringSecrets("pa-short")).toBe("pa-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
