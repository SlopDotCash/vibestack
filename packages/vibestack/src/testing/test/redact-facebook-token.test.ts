import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "EAACEdEose0cBAXk9Qm2Zp7Rt4Vw8Ny3Bc6Df" + "1Gh5Jk0Ls9Qw2Er5Ty8Ui3Op6As7Df9Gh2Jk4";

describe("redact.ts facebook token", () => {
  it("redacts and detects Facebook access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("facebook-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
