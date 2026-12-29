import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "samsara_api_Xk9Qm2Zp7R" + "t4Vw8Ny3Bc6Df1Gh5Jk0Ls";

describe("redact.ts samsara token", () => {
  it("redacts and detects Samsara API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("samsara-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
