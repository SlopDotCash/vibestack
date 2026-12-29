import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "tfp_Xk9Qm2Zp7Rt4Vw8Ny3Bc" + "6Df1Gh5Jk0Ls9Qw2Er5Ty8Ui";

describe("redact.ts typeform token", () => {
  it("redacts and detects Typeform personal tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("typeform-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
