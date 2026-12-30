import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "u1234567-" + "x".repeat(24),
  "ur123456-" + "x".repeat(24),
  "m123456-" + "x".repeat(24),
];

describe("redact.ts uptimerobot-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("uptimerobot-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
