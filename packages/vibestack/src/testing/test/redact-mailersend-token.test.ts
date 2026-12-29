import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "mlsn." + "aB3dE5gH7jK9mN2pQ4sT6vW8xY0zA1bC2dE4";

describe("redact.ts mailersend token", () => {
  it("redacts and detects MailerSend API tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mailersend-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
