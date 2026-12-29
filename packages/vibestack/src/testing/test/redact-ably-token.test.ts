import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "Ab1Cd2" + "." + "Ef3Gh4" + ":" + "Ij5Kl6Mn7Op8Qr9St0Uv1Wx2Yz3Ab4Cd5Ef6Gh7";

describe("redact.ts ably token", () => {
  it("redacts and detects Ably API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("ably-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
