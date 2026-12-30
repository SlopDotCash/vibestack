import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "SG_abcdefabcdefab" + "cdefabcdefabcdef12",
];

describe("redact.ts segmind token", () => {
  it("redacts and detects Segmind API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("segmind-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
