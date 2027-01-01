import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact gaming-streaming-tokens", () => {
  it("redacts the token shapes, keeps short lookalikes", () => {
    const tokens = [
      "lip_" + "abcdefghij0123456789".repeat(2),
      "RGAPI-abcdef01-2345-6789-abcd-ef0123456789",
      "oauth:" + "abcdef0123456789".repeat(2),
      "_|WARNING:-DO-NOT-SHARE-THIS." + "abcdefghij0123456789".repeat(2),
    ];
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: tokens[0] })).toEqual([
      { path: "$.note", reason: "lichess-token" },
    ]);
    expect(redactStringSecrets("lip_short")).toBe("lip_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
