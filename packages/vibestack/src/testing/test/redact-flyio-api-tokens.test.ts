import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "FlyV1 fm1_" + "x".repeat(40),
  "FlyV1 fo1_" + "x".repeat(40),
];

describe("redact.ts flyio-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("flyio-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
