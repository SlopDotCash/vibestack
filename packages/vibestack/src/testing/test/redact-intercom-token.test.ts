import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dG9rOi0Xk9Qm2Zp7Rt4Vw8N" + "y3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts intercom token", () => {
  it("redacts and detects Intercom access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("intercom-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
