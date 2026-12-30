import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "creem_test_abcdefghij" + "klmnopqrstuvwxyzabcdef",
    "creem_live_abcdefghij" + "klmnopqrstuvwxyzabcdef",
    "creem_fedcbazyxwvut" + "srqponmlkjihgfedcba",
];

describe("redact.ts creem token", () => {
  it("redacts and detects Creem API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("creem-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
