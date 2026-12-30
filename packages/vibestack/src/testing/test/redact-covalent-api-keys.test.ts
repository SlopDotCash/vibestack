import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "cqt_" + "x".repeat(27),
  "ckey_" + "x".repeat(27),
];

describe("redact.ts covalent-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("covalent-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
