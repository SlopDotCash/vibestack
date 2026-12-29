import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "EZAKXk9Qm2Zp7Rt4Vw8Ny3Bc6Df1G" + "h5Jk0Ls9Qw2Er5Ty8Ui3Op6As7Df9";

describe("redact.ts easypost token", () => {
  it("redacts and detects EasyPost API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("easypost-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
