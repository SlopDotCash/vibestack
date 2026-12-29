import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["tgp_v1_" + "aB3dE6gH9jK2mN5pQ8sT1vW4xY7zA0cFaB3dE6gH9jK"];

describe("redact.ts together-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("together-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
