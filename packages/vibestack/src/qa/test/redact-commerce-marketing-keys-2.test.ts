import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact commerce-marketing-keys-2", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "xnd_public_" + "abcdefghij0123456789".repeat(2),
      "Mid-server-" + "abcdefghij0123456789".repeat(2),
      "asat_" + "abcdef0123456789".repeat(2),
      "pk_" + "abcdef0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "xendit-key" },
    ]);
    expect(redactStringSecrets("xnd_public_short")).toBe("xnd_public_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
