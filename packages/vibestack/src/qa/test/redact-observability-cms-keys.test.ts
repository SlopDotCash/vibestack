import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact observability-cms-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "sntrys_" + "abcdefghij0123456789".repeat(3),
      "CFPAT-" + "abcdefghij0123456789".repeat(2),
      "phx_" + "abcdefghij0123456789".repeat(2),
      "NRAK-" + "ABCDEFGHIJ0123456789".repeat(2).slice(0, 27),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "sentry-token" },
    ]);
    expect(redactStringSecrets("sntrys_short")).toBe("sntrys_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
