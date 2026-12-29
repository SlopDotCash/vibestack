import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "live_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv1Wx2Yz3A";

describe("redact.ts gocardless token", () => {
  it("redacts and detects GoCardless access tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("gocardless-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
