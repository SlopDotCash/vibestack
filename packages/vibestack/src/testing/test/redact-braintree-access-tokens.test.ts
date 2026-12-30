import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "access_token$production$" + "x".repeat(16) + "$" + "a".repeat(32),
];

describe("redact.ts braintree-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("braintree-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
