import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "KEY_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab1Cd2Ef",
];

describe("redact.ts telnyx token", () => {
  it("redacts and detects Telnyx API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("telnyx-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
