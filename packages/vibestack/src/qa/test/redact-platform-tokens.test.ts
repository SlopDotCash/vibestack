import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact platform-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "HRKU-" + "abcdef01-2345-6789-abcd-ef0123456789",
      "dp.st." + "abcdefghij0123456789".repeat(3),
      "pscale_tkn_" + "abcdefghij0123456789".repeat(2),
      "hvs." + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "heroku-token" },
    ]);
    expect(redactStringSecrets("HRKU-short")).toBe("HRKU-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
