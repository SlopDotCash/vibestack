import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pul-" + "0123456789abcdef0123456789abcdef01234567";

describe("redact.ts pulumi-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("pulumi-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
