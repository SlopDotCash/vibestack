import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "cfsk_ma_prod_" + "x".repeat(32),
  "cfsk_ma_test_" + "x".repeat(32),
];

describe("redact.ts cashfree-secret-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("cashfree-secret-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
