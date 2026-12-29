import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "u1234567-" + "0123456789abcdef01234567";

describe("redact.ts uptimerobot-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("uptimerobot-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
