import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "ngrok_pat_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab1",
];

describe("redact.ts ngrok token", () => {
  it("redacts and detects ngrok access tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("ngrok-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
