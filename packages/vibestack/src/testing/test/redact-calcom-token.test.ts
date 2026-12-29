import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "cal_live_" + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1";

describe("redact.ts calcom token", () => {
  it("redacts and detects Cal.com API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("calcom-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
