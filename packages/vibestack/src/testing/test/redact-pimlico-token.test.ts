import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "pim_aaaaaaaaaaaaaaaaa" + "aaaaaaaaaaaaaaaaaaaaaa",
];

describe("redact.ts pimlico token", () => {
  it("redacts and detects Pimlico API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("pimlico-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
