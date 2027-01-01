import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact workflow-docs-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "pnu_" + "abcdefghij0123456789".repeat(2),
      "rdme_" + "abcdefghij0123456789".repeat(2),
      "ico-" + "abcdefghij0123456789".repeat(2),
      "samsara_api_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "prefect-api-key" },
    ]);
    expect(redactStringSecrets("pnu_short")).toBe("pnu_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
