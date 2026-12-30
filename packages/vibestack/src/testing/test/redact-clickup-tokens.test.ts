import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "pk_12345678_"+"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
];

describe("redact.ts clickup-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("clickup-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
