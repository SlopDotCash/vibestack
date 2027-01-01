import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact commerce-payment-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "ck_" + "abcdef0123456789".repeat(2),
      "cs_" + "abcdef0123456789".repeat(2),
      "APP_USR-1234567890123456-" + "abcdefghij0123456789".repeat(2),
      "access_token$production$abcdefghij012345$" + "abcdef0123456789".repeat(2),
      "access-production-abcdef01-2345-6789-abcd-ef0123456789",
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "woocommerce-key" },
    ]);
    expect(redactStringSecrets("ck_short")).toBe("ck_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
