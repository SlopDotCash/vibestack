import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact hosting-devtools-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "dckr_pat_" + "abcdefghij0123456789".repeat(2),
      "nfp_" + "abcdefghij0123456789".repeat(2),
      "ATCTT3xFfGN0" + "abcdefghij0123456789".repeat(2),
      "ATTA" + "abcdef0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "docker-pat" },
    ]);
    expect(redactStringSecrets("nfp_short")).toBe("nfp_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
