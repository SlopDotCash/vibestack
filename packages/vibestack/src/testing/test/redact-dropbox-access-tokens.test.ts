import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "sl." + "x".repeat(120),
];

describe("redact.ts dropbox-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("dropbox-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
