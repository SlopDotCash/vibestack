import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "perm:"+"YWJjZA==.ZWZnaA==.abcdefghij0123456789klmnopqrstuv",
];

describe("redact.ts youtrack-permanent-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("youtrack-permanent-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
