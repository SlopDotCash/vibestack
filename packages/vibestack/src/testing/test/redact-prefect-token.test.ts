import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pnu_Xk9Qm2Zp7Rt4Vw8N" + "y3Bc6Df1Gh5Jk0Ls9Qw2";

describe("redact.ts prefect token", () => {
  it("redacts and detects Prefect API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("prefect-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
