import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "jina_" + "0123456789abcdef".repeat(3) + "0123456789ab",
];

describe("redact.ts jina token", () => {
  it("redacts and detects Jina API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("jina-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
