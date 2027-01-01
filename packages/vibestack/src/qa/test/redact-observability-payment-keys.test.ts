import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact observability-payment-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "glsa_" + "abcdefghij0123456789".repeat(2),
      "PMAK-" + "abcdef0123456789".repeat(2).slice(0, 24) + "-" + "abcdef0123456789".repeat(3).slice(0, 34),
      "sq0atp-" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "grafana-token" },
    ]);
    expect(redactStringSecrets("glsa_short")).toBe("glsa_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
