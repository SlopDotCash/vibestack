import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "secret-token:" + "mercury_production_wma_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab1" + "_yrucrem",
];

describe("redact.ts mercury token", () => {
  it("redacts and detects Mercury API tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mercury-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
