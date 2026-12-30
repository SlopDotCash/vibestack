import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "0123456789abcdef01234567" + ":" + "0123456789abcdef".repeat(4),
];

describe("redact.ts ghost token", () => {
  it("redacts and detects Ghost Admin API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("ghost-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
