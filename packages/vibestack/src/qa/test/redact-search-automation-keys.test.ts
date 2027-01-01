import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact search-automation-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "tvly-" + "abcdefghij0123456789".repeat(2),
      "fc-" + "abcdef0123456789".repeat(2),
      "tr_prod_" + "abcdefghij0123456789".repeat(2),
      "signkey-prod-" + "abcdef0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "tavily-key" },
    ]);
    expect(redactStringSecrets("tvly-short")).toBe("tvly-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
