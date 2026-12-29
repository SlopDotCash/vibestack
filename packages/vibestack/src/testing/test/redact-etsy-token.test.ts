import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "12345678.Xk9Qm2Z" + "p7Rt4Vw8Ny3Bc6Df1";

describe("redact.ts etsy token", () => {
  it("redacts and detects Etsy API keystrings by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("etsy-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
