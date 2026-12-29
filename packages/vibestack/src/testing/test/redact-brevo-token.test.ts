import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "xkeysib-" + "0123456789abcdef".repeat(4) + "-0123456789abcdef";

describe("redact.ts brevo token", () => {
  it("redacts and detects a Brevo token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("brevo-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
