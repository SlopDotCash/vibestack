import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact social-commerce-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "EAACEdEose0cBA" + "abcdefghij0123456789".repeat(2),
      "12345678." + "abcdefghij0123456789".repeat(2),
      "sc_" + "abcdefghij0123456789".repeat(2),
      "ion_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "facebook-access-token" },
    ]);
    expect(redactStringSecrets("sc_short")).toBe("sc_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
