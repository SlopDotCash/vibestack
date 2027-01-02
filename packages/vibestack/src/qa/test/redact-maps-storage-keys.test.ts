import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact maps-storage-keys", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "sk.eyJ" + "abcdefghij0123456789".repeat(2) + "." + "abcdefghij0123456789".repeat(2),
      "AAPK" + "abcdefghij0123456789".repeat(2),
      "MLY|123456789|" + "abcdefghij0123456789".repeat(2),
      "K001" + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "mapbox-secret-token" },
    ]);
    expect(redactStringSecrets("sk.short")).toBe("sk.short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
