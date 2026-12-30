import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "xnd_production_"+"abcdefghij0123456789klmnopqrstuv",
  "xnd_development_"+"abcdefghij0123456789klmnopqrstuv",
];

describe("redact.ts xendit-secret-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("xendit-secret-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
