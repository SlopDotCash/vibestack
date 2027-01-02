import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact infra-ai-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "abcdefghij0123" + ".atlasv1." + "abcdefghij0123456789".repeat(2),
      "as-" + "abcdefghij0123456789",
      "fw_" + "abcdefghij0123456789".repeat(2),
      "jina_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "terraform-token" },
    ]);
    expect(redactStringSecrets("fw_short")).toBe("fw_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
