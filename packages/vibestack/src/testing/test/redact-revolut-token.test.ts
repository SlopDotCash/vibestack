import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "oa_prod_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab1",
    "oa_sand_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6Ab-",
];

describe("redact.ts revolut token", () => {
  it("redacts and detects Revolut Business access/refresh tokens by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("revolut-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
