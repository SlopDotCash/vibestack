import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "dt0c01." + "X".repeat(24) + "." + "x".repeat(64),
];

describe("redact.ts dynatrace-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("dynatrace-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
