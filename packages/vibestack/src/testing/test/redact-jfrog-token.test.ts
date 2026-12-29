import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "AKCpXk9Qm2Zp7Rt4Vw8Ny3Bc6Df1Gh5Jk0Ls" + "9Qw2Er5Ty8Ui3Op6As7Df9Gh2Jk4Lz6Xc8Vb0";

describe("redact.ts jfrog token", () => {
  it("redacts and detects JFrog API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("jfrog-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
