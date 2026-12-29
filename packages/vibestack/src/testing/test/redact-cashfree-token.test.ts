import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "cfsk_ma_prod_" + "Ab1Cd2Ef3Gh4Ij5Kl6Mn7Op8";

describe("redact.ts cashfree token", () => {
  it("redacts and detects Cashfree secret keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("cashfree-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
