import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "AAAAab1cd2ef3gh4ij5kl6mn7op8qr9st0uv2wx4yz6" + "ab1cd2ef3gh4ij5kl6mn7%3Dab1cd2ef3gh4ij5kl6mn",
];

describe("redact.ts twitter-bearer token", () => {
  it("redacts and detects X (Twitter) app-only bearer tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("twitter-bearer-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
