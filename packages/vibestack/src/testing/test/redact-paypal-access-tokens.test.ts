import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "A21AA" + "x".repeat(40),
];

describe("redact.ts paypal-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("paypal-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
