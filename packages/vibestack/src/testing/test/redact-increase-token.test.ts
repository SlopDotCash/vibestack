import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "increase_sandbox_key_abcde" + "fghijklmnopqrstuvwxyzabcdef",
    "increase_live_key_fedcbaz" + "yxwvutsrqponmlkjihgfedcba",
];

describe("redact.ts increase token", () => {
  it("redacts and detects Increase API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("increase-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
