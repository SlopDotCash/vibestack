import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "cog_ab1cd2ef3gh4ij5kl6" + "mn7op8qr9st0uv2wx4yz6a",
];

describe("redact.ts devin token", () => {
  it("redacts and detects Devin API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("devin-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
