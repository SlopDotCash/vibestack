import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "p8e-"+"abcdef0123456789abcdef0123456789",
];

describe("redact.ts adobe-client-secret shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("adobe-client-secret");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
