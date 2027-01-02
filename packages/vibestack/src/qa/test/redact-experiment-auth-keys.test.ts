import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact experiment-auth-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "hcaik_" + "abcdefghij0123456789".repeat(2),
      "secret-" + "abcdefghij0123456789".repeat(2),
      "secret-token-live-" + "abcdefghij0123456789".repeat(2),
      "sk" + "abcdef0123456789".repeat(4),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "honeycomb-key" },
    ]);
    expect(redactStringSecrets("hcaik_short")).toBe("hcaik_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
