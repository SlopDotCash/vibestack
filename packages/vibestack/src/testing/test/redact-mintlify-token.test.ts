import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "mint_abcdefghijklm" + "nopqrstuvwxyzabcdef",
    "mint_dsc_abcdefghijk" + "lmnopqrstuvwxyzabcdef",
    "mint_us_fedcbazyxwvu" + "tsrqponmlkjihgfedcba",
];

describe("redact.ts mintlify token", () => {
  it("redacts and detects Mintlify API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mintlify-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
