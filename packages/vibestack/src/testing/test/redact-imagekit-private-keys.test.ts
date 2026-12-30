import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "private_" + "x".repeat(32),
];

describe("redact.ts imagekit-private-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("imagekit-private-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
