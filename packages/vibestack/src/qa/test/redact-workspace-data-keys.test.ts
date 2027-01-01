import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact workspace-data-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "pat" + "abcdefghij0123" + "." + "abcdef0123456789".repeat(4),
      "ntn_" + "abcdefghij0123456789".repeat(3),
      "sdk-" + "abcdef01-2345-6789-abcd-ef0123456789",
      "xaat-" + "abcdef01-2345-6789-abcd-ef0123456789",
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "airtable-token" },
    ]);
    expect(redactStringSecrets("ntn_short")).toBe("ntn_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
