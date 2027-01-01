import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact devtools-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "figd_" + "abcdefghij0123456789".repeat(2),
      "ATATT3xFfGF0" + "abcdefghij0123456789".repeat(2),
      "pat-na1-" + "abcdef0123456789".repeat(2),
      "pk_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "figma-token" },
    ]);
    expect(redactStringSecrets("figd_short")).toBe("figd_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
