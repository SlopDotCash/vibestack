import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "npg_Xk9Qm" + "2Zp7Rt4Vw8Ny3Bc6Df1";

describe("redact.ts neon token", () => {
  it("redacts and detects Neon database passwords by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("neon-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
