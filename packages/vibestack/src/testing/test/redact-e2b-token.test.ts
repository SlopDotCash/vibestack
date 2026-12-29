import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "e2b_0123456789abcdef01" + "23456789abcdef01234567";

describe("redact.ts e2b token", () => {
  it("redacts and detects a E2B token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("e2b-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
