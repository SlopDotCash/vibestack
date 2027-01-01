import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact realtime-docs-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "sec-c-abcdef01-2345-6789-abcd-ef0123456789",
      "fnAF" + "abcdefghij0123456789".repeat(2),
      "gb_api_" + "abcdefghij0123456789".repeat(2),
      "retool_ak_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "pubnub-key" },
    ]);
    expect(redactStringSecrets("gb_api_short")).toBe("gb_api_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
