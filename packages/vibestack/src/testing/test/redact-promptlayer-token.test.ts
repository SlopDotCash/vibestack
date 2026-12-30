import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "pl_abcdefabcdefab" + "cdefabcdefabcdef12",
];

describe("redact.ts promptlayer token", () => {
  it("redacts and detects PromptLayer API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("promptlayer-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
