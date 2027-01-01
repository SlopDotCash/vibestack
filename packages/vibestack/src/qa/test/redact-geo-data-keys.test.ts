import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact geo-data-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "fsq3" + "abcdefghij0123456789".repeat(2),
      "prj_live_sk_" + "abcdefghij0123456789".repeat(2),
      "pk." + "abcdef0123456789".repeat(2),
      "CG-" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "foursquare-api-key" },
    ]);
    expect(redactStringSecrets("fsq3short")).toBe("fsq3short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
