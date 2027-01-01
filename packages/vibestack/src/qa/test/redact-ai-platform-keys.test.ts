import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact ai-platform-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "csk-" + "abcdefghij0123456789".repeat(2),
      "tgp_v1_" + "abcdefghij0123456789".repeat(2),
      "rpa_" + "abcdefghij0123456789".repeat(2),
      "wandb_v1_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "cerebras-key" },
    ]);
    expect(redactStringSecrets("csk-short")).toBe("csk-short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
