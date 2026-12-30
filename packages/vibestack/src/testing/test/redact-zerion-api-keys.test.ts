import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "zk_dev_" + "x".repeat(32),
  "zk_prod_" + "x".repeat(32),
];

describe("redact.ts zerion-api-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("zerion-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
