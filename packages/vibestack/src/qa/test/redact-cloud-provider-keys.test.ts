import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact cloud-provider-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "LTAI" + "ABCDEFGH12345678",
      "AKID" + "ABCDEFGHIJ0123456789".repeat(2),
      "ops_eyJ" + "abcdefghij0123456789".repeat(2),
      "FlyV1 fm1_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "alibaba-access-key" },
    ]);
    expect(redactStringSecrets("LTAIshort")).toBe("LTAIshort");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
