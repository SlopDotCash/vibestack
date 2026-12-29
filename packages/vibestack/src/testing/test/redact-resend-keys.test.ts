import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "re_" + "aB3dEf7hJk1mNp5qRs9tUvWxYz012345";

describe("redact.ts resend-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("resend-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
