import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact payment-provider-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "rzp_live_" + "abcdefghij012345",
      "FLWSECK_TEST-" + "abcdefghij0123456789".repeat(2),
      "pdl_live_apikey_" + "abcdefghij0123456789".repeat(2),
      "polar_oat_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "razorpay-key" },
    ]);
    expect(redactStringSecrets("rzp_live_short")).toBe("rzp_live_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
