import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "pnu_"+"abcdefghijklmnopqrstuvwxyz0123456789",
];

describe("redact.ts prefect-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("prefect-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
