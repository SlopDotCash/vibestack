import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "da2-ab1cd2ef3gh" + "4ij5kl6mn7op8qr",
];

describe("redact.ts appsync token", () => {
  it("redacts and detects AWS AppSync API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("appsync-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
