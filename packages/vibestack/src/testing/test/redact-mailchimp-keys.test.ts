import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "0123456789abcdef0123456789abcdef" + "-us14";

describe("redact.ts mailchimp-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mailchimp-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
