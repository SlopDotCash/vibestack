import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "dodo_live_abcdefghijk" + "lmnopqrstuvwxyzabcdef",
    "dodo_test_fedcbazyxwv" + "utsrqponmlkjihgfedcba",
];

describe("redact.ts dodo token", () => {
  it("redacts and detects Dodo Payments API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("dodo-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
