import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "ak-" + "x".repeat(22),
  "as-" + "x".repeat(22),
];

describe("redact.ts modal-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("modal-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
