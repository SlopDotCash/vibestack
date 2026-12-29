import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "lsv2_pt_" + "0123456789abcdef" + "0123456789abcdef" + "_0123456789",
  "lsv2_sk_" + "0123456789abcdef" + "0123456789abcdef" + "_0123456789",
];

describe("redact.ts langsmith-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("langsmith-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
