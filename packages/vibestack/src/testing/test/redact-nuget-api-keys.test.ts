import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "oy2" + "x".repeat(43),
];

describe("redact.ts nuget-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("nuget-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
