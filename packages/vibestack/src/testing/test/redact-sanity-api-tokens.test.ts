import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "sk" + "x".repeat(80),
];

describe("redact.ts sanity-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("sanity-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
