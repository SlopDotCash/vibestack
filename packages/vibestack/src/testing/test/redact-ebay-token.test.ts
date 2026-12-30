import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "v^1.1#i^1#f^0#p^3#r^1#t^ab1" + "cd2ef3gh4ij5kl6mn7op8qr9st0",
];

describe("redact.ts ebay token", () => {
  it("redacts and detects eBay OAuth tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("ebay-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
