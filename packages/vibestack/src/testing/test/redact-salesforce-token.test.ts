import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "00D5g000004abcd!ab1cd2ef3gh4" + "ij5kl6mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts salesforce token", () => {
  it("redacts and detects Salesforce session tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("salesforce-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
