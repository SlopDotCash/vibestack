import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "fio-u-Xk9Qm2Zp7Rt4V" + "w8Ny3Bc6Df1Gh5Jk0Ls";

describe("redact.ts frameio token", () => {
  it("redacts and detects Frame.io API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("frameio-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
