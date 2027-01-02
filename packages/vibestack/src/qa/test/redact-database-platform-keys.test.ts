import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact database-platform-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "sbp_" + "abcdef0123456789".repeat(2),
      "npg_" + "abcdefghij0123456789".repeat(2),
      "xau_" + "abcdefghij0123456789".repeat(2),
      "prod:abcdefghij-0123456789|" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "supabase-access-token" },
    ]);
    expect(redactStringSecrets("sbp_short")).toBe("sbp_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
