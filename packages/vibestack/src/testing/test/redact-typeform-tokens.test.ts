import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "tfp_"+"abcdefabcdef0123456789abcdefabcdef012345",
];

describe("redact.ts typeform-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("typeform-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
