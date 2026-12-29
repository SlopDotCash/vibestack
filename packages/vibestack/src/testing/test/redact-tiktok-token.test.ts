import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "act." + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0" + "!5259";

describe("redact.ts tiktok token", () => {
  it("redacts and detects TikTok OAuth tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("tiktok-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
