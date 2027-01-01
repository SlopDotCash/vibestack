import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact media-identity-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "private_" + "abcdefghij0123456789".repeat(2),
      "secret_" + "abcdefghij0123456789".repeat(2),
      "jca_" + "abcdefghij0123456789".repeat(2),
      "00" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "imagekit-private-key" },
    ]);
    expect(redactStringSecrets("private_short")).toBe("private_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
