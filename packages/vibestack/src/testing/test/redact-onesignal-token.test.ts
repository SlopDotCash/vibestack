import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "os_v2_app_" + "abcdefghijklmnopqrstuvwxyz234567".repeat(3) + "abcdefghij";

describe("redact.ts onesignal token", () => {
  it("redacts and detects OneSignal API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("onesignal-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
