import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "pk1_" + "x".repeat(64),
  "sk1_" + "x".repeat(64),
];

describe("redact.ts porkbun-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("porkbun-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
