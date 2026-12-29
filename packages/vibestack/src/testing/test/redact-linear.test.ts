import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "lin_api_" + "0123456789abcdef".repeat(2) + "01234567";

describe("redact.ts linear token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("linear-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
