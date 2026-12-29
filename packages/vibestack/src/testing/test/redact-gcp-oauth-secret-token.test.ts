import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "GOCSPX-Xk9Q" + "m2Zp7Rt4Vw8Ny3Bc6Df1Gh5J";

describe("redact.ts gcp-oauth-secret token", () => {
  it("redacts and detects Google OAuth client secrets by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("gcp-oauth-client-secret");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
