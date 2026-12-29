import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "00Xk9Qm2Zp7Rt4Vw8Ny3Bc" + "6Df1Gh5Jk0Ls9Qw2Er5Ty8";

describe("redact.ts okta token", () => {
  it("redacts and detects Okta API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("okta-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
