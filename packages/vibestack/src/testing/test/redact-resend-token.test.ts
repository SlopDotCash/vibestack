import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "re_0123456789abcdefghijklmnopqrstuv";

describe("redact.ts resend token", () => {
  it("redacts and detects a Resend token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("resend-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
