import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "KGAT_0123456789abc" + "def0123456789abcdef",
];

describe("redact.ts kaggle token", () => {
  it("redacts and detects Kaggle API tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("kaggle-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
