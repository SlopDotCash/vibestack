import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "Y2lzY29zcGFyazovL3VzL1BFT1BMRS8Xk9Q" + "m2Zp7Rt4Vw8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts webex token", () => {
  it("redacts and detects Webex access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("webex-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
