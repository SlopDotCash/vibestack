import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ion_Xk9Qm2Zp7Rt4Vw" + "8Ny3Bc6Df1Gh5Jk0Ls";

describe("redact.ts ionic token", () => {
  it("redacts and detects Ionic API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("ionic-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
