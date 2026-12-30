import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "mb_" + "x".repeat(43) + "=",
];

describe("redact.ts metabase-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("metabase-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
