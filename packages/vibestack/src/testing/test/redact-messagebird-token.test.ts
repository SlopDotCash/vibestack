import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "live_Xk9Qm2Zp7R" + "t4Vw8Ny3Bc6Df1G";

describe("redact.ts messagebird token", () => {
  it("redacts and detects MessageBird API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("messagebird-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
