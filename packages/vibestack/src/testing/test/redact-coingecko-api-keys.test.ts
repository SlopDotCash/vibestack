import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "CG-" + "x".repeat(24),
];

describe("redact.ts coingecko-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("coingecko-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
