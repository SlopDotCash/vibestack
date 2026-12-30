import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "v2xabcdefabcdefabcdefabcdefabcdef" + "12abcdefabcdefabcdefabcdefabcdef12",
];

describe("redact.ts bitgo token", () => {
  it("redacts and detects BitGo access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("bitgo-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
