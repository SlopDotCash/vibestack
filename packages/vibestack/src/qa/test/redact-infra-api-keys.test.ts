import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact infra-api-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "tskey-api-" + "abcdefghij0123456789".repeat(2),
      "tskey-auth-" + "abcdefghij0123456789".repeat(2),
      "rnd_" + "abcdefghij0123456789".repeat(2),
      "dapi" + "abcdef0123456789".repeat(2),
      "SCWSECRET-" + "abcdef0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "tailscale-key" },
    ]);
    expect(redactStringSecrets("rnd_short")).toBe("rnd_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
