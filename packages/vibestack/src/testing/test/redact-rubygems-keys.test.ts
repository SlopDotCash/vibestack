import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "rubygems" + "0123456789abcdef" + "0123456789abcdef" + "0123456789abcdef",
];

describe("redact.ts rubygems-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("rubygems-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
