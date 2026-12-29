import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "CCIPAT_Xk9Qm2Zp" + "7Rt4Vw8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts circleci token", () => {
  it("redacts and detects CircleCI personal API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("circleci-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
