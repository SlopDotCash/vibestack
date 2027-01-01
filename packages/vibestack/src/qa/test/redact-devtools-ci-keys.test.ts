import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact devtools-ci-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "squ_" + "abcdef0123456789".repeat(3),
      "bkua_" + "abcdef0123456789".repeat(3),
      "pul-" + "abcdef0123456789".repeat(3),
      "apify_api_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "sonar-token" },
    ]);
    expect(redactStringSecrets("squ_short")).toBe("squ_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
