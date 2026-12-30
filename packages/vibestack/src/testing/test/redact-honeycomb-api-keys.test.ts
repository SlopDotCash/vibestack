import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "hcaik_" + "x".repeat(58),
  "hcxik_" + "x".repeat(58),
];

describe("redact.ts honeycomb-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("honeycomb-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
