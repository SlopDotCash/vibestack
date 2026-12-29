import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xkeysib-" + "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef" + "-" + "0123456789abcdef";

describe("redact.ts brevo-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("brevo-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
