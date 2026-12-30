import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "TEST_API_KEY:Ab1Cd2Ef3Gh4:" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6",
    "LIVE_API_KEY:Ab1Cd2Ef3Gh4:" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6",
];

describe("redact.ts circle token", () => {
  it("redacts and detects Circle API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("circle-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
