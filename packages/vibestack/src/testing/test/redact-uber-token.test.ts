import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "KA.ab1cd2ef3gh4ij5kl6" + "mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts uber token", () => {
  it("redacts and detects Uber server tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("uber-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
