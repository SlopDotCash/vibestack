import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "xau_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6",
];

describe("redact.ts xata token", () => {
  it("redacts and detects Xata API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("xata-api-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
