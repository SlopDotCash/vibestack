import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pul-0123456789abcdef01" + "23456789abcdef01234567";

describe("redact.ts pulumi token", () => {
  it("redacts and detects Pulumi access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("pulumi-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
