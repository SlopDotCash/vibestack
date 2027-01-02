import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact chat-dev-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "syt_" + "abcdefghij0123456789".repeat(2) + "_abc123",
      "zpka_" + "abcdefghij0123456789".repeat(2),
      "mint_" + "abcdefghij0123456789".repeat(2),
      "api-" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "matrix-access-token" },
    ]);
    expect(redactStringSecrets("api-short")).toBe("api-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
