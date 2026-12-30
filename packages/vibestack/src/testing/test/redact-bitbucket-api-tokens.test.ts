import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "ATBB" + "x".repeat(32),
];

describe("redact.ts bitbucket-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("bitbucket-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
