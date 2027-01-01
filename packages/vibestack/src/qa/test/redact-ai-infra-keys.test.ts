import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact ai-infra-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "r8_" + "abcdefghij0123456789".repeat(2),
      "lsv2_pt_" + "abcdefghij0123456789".repeat(2),
      "pcsk_" + "abcdefghij0123456789".repeat(3),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "replicate-key" },
    ]);
    expect(redactStringSecrets("r8_short")).toBe("r8_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
