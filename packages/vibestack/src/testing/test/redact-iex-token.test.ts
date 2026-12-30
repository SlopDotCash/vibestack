import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "pk_aaaaaaaaaaaaaa" + "aaaaaaaaaaaaaaaaaa",
];

describe("redact.ts iex token", () => {
  it("redacts and detects IEX Cloud API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("iex-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
