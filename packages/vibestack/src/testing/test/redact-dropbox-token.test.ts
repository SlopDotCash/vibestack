import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sl.Xk9Qm2Zp7Rt4Vw8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5Ty8Ui3Op6As7Df9" + "Gh2Jk4Lz6Xc8Vb0Nm3Qw5Er7Ty9Ui1Op3As5Df7Gh9Jk2Lz4Xc6Vb8Nm0";

describe("redact.ts dropbox token", () => {
  it("redacts and detects Dropbox access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("dropbox-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
