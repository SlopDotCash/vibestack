import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "csk-Xk9Qm2Zp7Rt4V" + "w8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5Ty8Ui3Op6";

describe("redact.ts cerebras token", () => {
  it("redacts and detects Cerebras API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("cerebras-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
