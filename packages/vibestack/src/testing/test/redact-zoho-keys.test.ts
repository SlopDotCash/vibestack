import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "1000." + "0123456789abcdef".repeat(2) + "." + "0123456789abcdef".repeat(2);

describe("redact.ts zoho-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("zoho-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
