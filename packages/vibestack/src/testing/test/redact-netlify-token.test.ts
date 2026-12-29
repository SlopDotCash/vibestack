import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "nfp_Xk9Qm2Zp7R" + "t4Vw8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts netlify token", () => {
  it("redacts and detects Netlify personal access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("netlify-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
