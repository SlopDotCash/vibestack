import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "NRAK-" + "ABC123DEF456GHI789JKL012MNO";

describe("redact.ts newrelic-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("newrelic-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
