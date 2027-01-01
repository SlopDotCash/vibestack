import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact forms-scheduling-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "tfp_" + "abcdefghij0123456789".repeat(2),
      "cal_live_" + "abcdefghij0123456789".repeat(2),
      "sup_sk_" + "abcdefghij0123456789".repeat(2),
      "project_secret_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "typeform-token" },
    ]);
    expect(redactStringSecrets("tfp_short")).toBe("tfp_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
