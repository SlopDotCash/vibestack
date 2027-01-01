import { describe, expect, it } from "vitest";
import { findSecrets, isSecretKeyName, redactPayload } from "../../redact.ts";

describe("redact secret key names", () => {
  it("redacts mnemonic, seed phrase, passphrase, csrf and otp fields and flags them when unredacted", () => {
    const payload = {
      mnemonic: "abandon ability able about above absent absorb abstract absurd abuse access accident",
      seedPhrase: "legal winner thank year wave sausage worth useful legal winner thank yellow",
      passphrase: "correct horse battery staple",
      csrf: "0123456789abcdef0123456789abcdef",
      otp: "123456",
      totp: "654321",
      theme: "dark",
    };
    expect(redactPayload(payload)).toEqual({
      mnemonic: "[REDACTED]",
      seedPhrase: "[REDACTED]",
      passphrase: "[REDACTED]",
      csrf: "[REDACTED]",
      otp: "[REDACTED]",
      totp: "[REDACTED]",
      theme: "dark",
    });
    expect(findSecrets(payload).map((match) => match.path).sort()).toEqual([
      "$.csrf",
      "$.mnemonic",
      "$.otp",
      "$.passphrase",
      "$.seedPhrase",
      "$.totp",
    ]);
    expect(isSecretKeyName("password")).toBe(true);
    expect(isSecretKeyName("theme")).toBe(false);
  });
});
