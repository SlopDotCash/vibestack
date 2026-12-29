import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "CCIPAT_" + "aB3dEf7hJk1mNp5qRs9tUv" + "_" + "0123456789abcdef".repeat(2) + "01234567";

describe("redact.ts circleci-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("circleci-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
