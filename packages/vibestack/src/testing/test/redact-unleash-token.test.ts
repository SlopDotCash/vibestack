import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "default:production.v2_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0";

describe("redact.ts unleash token", () => {
  it("redacts and detects Unleash secure API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("unleash-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
