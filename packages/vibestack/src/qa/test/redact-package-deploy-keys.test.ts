import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact package-deploy-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "CLOJARS_" + "abcdefghij0123456789".repeat(2),
      "oy2" + "abcdefghij0123456789".repeat(2),
      "dnkey_" + "abcdefghij0123456789".repeat(2),
      "API-" + "ABCDEFGHIJ0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "clojars-token" },
    ]);
    expect(redactStringSecrets("CLOJARS_short")).toBe("CLOJARS_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
