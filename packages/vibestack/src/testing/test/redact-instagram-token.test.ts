import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "IGQVJabcdefghijklmnopqrstu" + "vwxyzabcdefabcdefghijklmnop",
];

describe("redact.ts instagram token", () => {
  it("redacts and detects Instagram access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("instagram-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
