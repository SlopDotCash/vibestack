import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact shipping-travel-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "shippo_live_" + "abcdefghij0123456789".repeat(2),
      "EZAK" + "abcdefghij0123456789".repeat(2),
      "duffel_test_" + "abcdefghij0123456789".repeat(2),
      "amzn1.oa2-cs.v1." + "abcdef0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "shippo-token" },
    ]);
    expect(redactStringSecrets("shippo_live_short")).toBe("shippo_live_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
