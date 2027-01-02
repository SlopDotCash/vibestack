import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact work-pay-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "1/1234567890123:" + "abcdef0123456789".repeat(2),
      "E21AA" + "abcdefghij0123456789".repeat(2),
      "standard_" + "abcdef0123456789".repeat(2),
      "service:my-graph:" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "asana-pat" },
    ]);
    expect(redactStringSecrets("1/123:short")).toBe("1/123:short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
