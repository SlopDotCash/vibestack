import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "1/1201234567890123:" + "0123456789abcdef0123456789abcdef",
];

describe("redact.ts asana token", () => {
  it("redacts and detects Asana personal access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("asana-pat");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
