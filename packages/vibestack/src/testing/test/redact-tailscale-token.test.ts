import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "tskey-api-Xk9Qm2" + "Zp7Rt4Vw8Ny3Bc6Df1Gh5Jk0Ls9Qw2Er5T";

describe("redact.ts tailscale token", () => {
  it("redacts and detects Tailscale API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("tailscale-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
