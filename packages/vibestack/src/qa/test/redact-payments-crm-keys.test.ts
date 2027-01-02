import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact payments-crm-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "AQE" + "abcdefghij0123456789".repeat(2),
      "api_" + "abcdefghij0123456789".repeat(2),
      "rak_" + "abcdef0123456789".repeat(2),
      "gapi_" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "adyen-api-key" },
    ]);
    expect(redactStringSecrets("api_short")).toBe("api_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
