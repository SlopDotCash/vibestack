import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "tk-us-ab1cd2ef3gh4ij5kl6mn7" + "op8qr9st0uv2wx4yz6ab1cd2ef3",
];

describe("redact.ts scalingo token", () => {
  it("redacts and detects Scalingo API tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("scalingo-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
