import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact ai-provider-keys-2", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "gsk_" + "abcdefghij0123456789".repeat(2),
      "pplx-" + "abcdefghij0123456789".repeat(2),
      "e2b_" + "abcdef0123456789".repeat(2),
      "pk-lf-abcdef01-2345-6789-abcd-ef0123456789",
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "groq-key" },
    ]);
    expect(redactStringSecrets("gsk_short")).toBe("gsk_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
