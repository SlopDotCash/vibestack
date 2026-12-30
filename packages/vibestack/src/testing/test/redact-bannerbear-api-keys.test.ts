import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "bb_pr_" + "x".repeat(32),
  "bb_ak_v5_" + "x".repeat(32),
];

describe("redact.ts bannerbear-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("bannerbear-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
