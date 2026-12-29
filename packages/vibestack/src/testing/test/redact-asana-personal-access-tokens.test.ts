import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = ["1/1201234567890123:" + "0123456789abcdef0123456789abcdef"];

describe("redact.ts asana-pat shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("asana-pat");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
