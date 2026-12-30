import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "CCDB1_"+"abcdefghij_0123456789klmnopqrst",
];

describe("redact.ts cockroachdb-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("cockroachdb-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
