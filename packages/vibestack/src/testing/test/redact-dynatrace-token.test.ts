import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dt0c01.Xk9Qm2Zp7Rt4Vw8Ny3Bc6Df1.Gh5Jk0Ls9Qw2Er5T" + "y8Ui3Op6As7Df9Gh2Jk4Lz6Xc8Vb0Nm3Qw5Er7Ty9Ui1Op3A";

describe("redact.ts dynatrace token", () => {
  it("redacts and detects Dynatrace API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("dynatrace-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
