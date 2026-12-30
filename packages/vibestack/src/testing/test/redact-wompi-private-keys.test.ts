import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "prv_prod_" + "x".repeat(32),
  "prv_test_" + "x".repeat(32),
  "prod_events_" + "x".repeat(32),
  "prod_integrity_" + "x".repeat(32),
];

describe("redact.ts wompi-private-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("wompi-private-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
