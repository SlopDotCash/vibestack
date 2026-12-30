import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "EZAK"+"abcdefghijklmnopqrstuvwxyz0123456789abcd",
  "EZTK"+"abcdefghijklmnopqrstuvwxyz0123456789abcd",
];

describe("redact.ts easypost-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("easypost-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
