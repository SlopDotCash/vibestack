import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact push-realtime-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "os_v2_app_" + "abcdefghij0123456789".repeat(2),
      "pk_prod_" + "abcdefghij0123456789".repeat(2),
      "abcdef.ghijkl:" + "abcdefghij0123456789".repeat(2),
      "AAAA" + "abcdefghij0123456789".repeat(2) + ":APA91b" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "onesignal-api-key" },
    ]);
    expect(redactStringSecrets("os_v2_app_short")).toBe("os_v2_app_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
