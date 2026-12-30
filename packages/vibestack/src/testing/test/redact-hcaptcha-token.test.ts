import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "0xabcdefabcdefabcdefa" + "bcdefabcdef12abcdefab",
];

describe("redact.ts hcaptcha token", () => {
  it("redacts and detects hCaptcha secret keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("hcaptcha-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
