import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "retool_ak_" + "0123456789abcdef0123456789";

describe("redact.ts retool-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("retool-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
