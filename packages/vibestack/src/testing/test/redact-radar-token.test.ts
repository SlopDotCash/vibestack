import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "prj_live_sk_abcdefghij" + "klmnopqrstuvwxyzabcdef",
    "prj_test_sk_fedcbazyxw" + "vutsrqponmlkjihgfedcba",
];

describe("redact.ts radar token", () => {
  it("redacts and detects Radar secret keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("radar-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
