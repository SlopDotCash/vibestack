import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "oauth:xk9qm2zp7rt4" + "vw8ny3bc6df1gh5jk0";

describe("redact.ts twitch token", () => {
  it("redacts and detects Twitch OAuth tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("twitch-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
