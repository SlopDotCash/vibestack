import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact comms-support-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "SK" + "abcdef0123456789".repeat(2),
      "KEY0" + "abcdefghij0123456789".repeat(2),
      "live_" + "abcdefghij0123456789".repeat(2),
      "dG9rOi" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "twilio-api-key" },
    ]);
    expect(redactStringSecrets("SK_short")).toBe("SK_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
