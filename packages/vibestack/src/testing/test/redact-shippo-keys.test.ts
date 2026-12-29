import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const hex40 = "0123456789abcdef" + "0123456789abcdef" + "01234567";
const tokens = ["shippo_live_" + hex40, "shippo_test_" + hex40];

describe("redact.ts shippo-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("shippo-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
