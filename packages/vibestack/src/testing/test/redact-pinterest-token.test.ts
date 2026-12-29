import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pina_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8Qr9St0";

describe("redact.ts pinterest token", () => {
  it("redacts and detects Pinterest OAuth tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("pinterest-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
