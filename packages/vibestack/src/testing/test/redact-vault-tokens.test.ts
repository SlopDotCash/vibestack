import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "hvs." + "aB3dEf7hJk1mNp5qRs9tUvWx";

describe("redact.ts vault-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("vault-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
