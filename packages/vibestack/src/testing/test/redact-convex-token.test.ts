import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
    "prod:happy-jaguar-123|" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6" + "=",
    "preview:team-slug:project-slug|" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv2Wx4Yz6",
];

describe("redact.ts convex token", () => {
  it("redacts and detects Convex deploy keys by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("convex-deploy-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
