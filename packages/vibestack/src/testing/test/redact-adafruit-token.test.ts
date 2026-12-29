import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "aio_Xk9Qm2Zp7Rt4Vw" + "8Ny3Bc6Df1Gh5Jk0Ls";

describe("redact.ts adafruit token", () => {
  it("redacts and detects Adafruit IO keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("adafruit-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
