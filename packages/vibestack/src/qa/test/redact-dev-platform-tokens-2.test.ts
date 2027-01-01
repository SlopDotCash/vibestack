import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact dev-platform-tokens-2", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "lin_api_" + "abcdefghij0123456789".repeat(2),
      "CCIPAT_" + "abcdefghij0123456789".repeat(2),
      "cfat_" + "abcdefghij0123456789".repeat(2),
      "dtn_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "linear-api-key" },
    ]);
    expect(redactStringSecrets("lin_api_short")).toBe("lin_api_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
