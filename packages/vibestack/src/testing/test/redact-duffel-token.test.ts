import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "duffel_test_Xk9Qm2Zp7Rt4Vw" + "8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts duffel token", () => {
  it("redacts and detects Duffel API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("duffel-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
