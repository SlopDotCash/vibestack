import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "hvs.CAESIJ0123456789abcdefghijklmnopqrstuv";

describe("redact.ts vault token", () => {
  it("redacts and detects a HashiCorp Vault token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("vault-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
