import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "Xk9Qm2Zp7Rt4Vw.atlasv1.8Ny3Bc6Df1Gh5Jk0Ls9Qw" + "2Er5Ty8Ui3Op6As7Df9Gh2Jk4Lz6Xc8Vb0Nm3Qw5Er7Ty";

describe("redact.ts terraform token", () => {
  it("redacts and detects HCP Terraform tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("terraform-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
