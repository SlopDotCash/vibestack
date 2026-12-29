import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "tr_prod_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0",
    "tr_pat_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab",
];

describe("redact.ts trigger token", () => {
  it("redacts and detects Trigger.dev secret/API keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("trigger-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
