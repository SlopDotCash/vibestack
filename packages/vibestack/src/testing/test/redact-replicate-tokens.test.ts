import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "r8_" + "0123456789abcdef0123456789abcdef01234";

describe("redact.ts replicate-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("replicate-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
