import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "live_" + "x".repeat(30),
  "test_" + "x".repeat(30),
];

describe("redact.ts mollie-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mollie-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
