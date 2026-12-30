import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "BSA" + "x".repeat(28),
];

describe("redact.ts brave-search-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("brave-search-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
