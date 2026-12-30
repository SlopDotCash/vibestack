import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "api-abcdefabcdefab" + "cdefabcdefabcdef12",
];

describe("redact.ts smtp2go token", () => {
  it("redacts and detects SMTP2GO API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("smtp2go-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
