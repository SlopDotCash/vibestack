import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "PK" + "X".repeat(18),
  "AK" + "X".repeat(18),
];

describe("redact.ts alpaca-api-key-id shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("alpaca-api-key-id");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
