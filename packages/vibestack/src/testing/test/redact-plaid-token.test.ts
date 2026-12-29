import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "access-production-01234567-" + "89ab-cdef-0123-456789abcdef";

describe("redact.ts plaid token", () => {
  it("redacts and detects Plaid access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("plaid-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
