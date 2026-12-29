import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "hcaik_" + "0123456789abcdef01234567";

describe("redact.ts honeycomb-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("honeycomb-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
