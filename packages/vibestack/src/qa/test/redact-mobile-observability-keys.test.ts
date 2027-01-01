import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact mobile-observability-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "secret_live_" + "abcdefghij0123456789".repeat(2),
      "sl." + "abcdefghij0123456789".repeat(2),
      "dt0c01." + "abcdefghij0123456789".repeat(2),
      "fio-u-" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "branch-secret-key" },
    ]);
    expect(redactStringSecrets("secret_live_short")).toBe("secret_live_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
