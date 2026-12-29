import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "VF.DM." + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0Uv";

describe("redact.ts voiceflow token", () => {
  it("redacts and detects Voiceflow API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("voiceflow-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
