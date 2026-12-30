import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "Atzr|ab1cd2ef3gh4ij5kl" + "6mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts amazon-refresh token", () => {
  it("redacts and detects Login with Amazon refresh tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("amazon-refresh-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
