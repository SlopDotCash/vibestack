import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "key_" + "0123456789abcdef".repeat(8),
];

describe("redact.ts runway token", () => {
  it("redacts and detects Runway API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("runway-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
