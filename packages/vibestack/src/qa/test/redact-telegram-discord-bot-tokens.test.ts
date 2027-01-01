import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact telegram and discord bot tokens", () => {
  it("redacts bot tokens, keeps short ids and versions", () => {
    const telegram = "123456789:" + "AA" + "abcdefghijklmnopqrstuvwxyz0123456";
    const discord =
      "MTIzNDU2Nzg5MDEyMzQ1Njc4OTA" + "." + "AbC123" + "." + "abcdefghijklmnopqrstuvwxyzABCDEFGHIJK";
    const mfa = "mfa." + "a".repeat(84);
    expect(redactStringSecrets(`bot ${telegram} end`)).toBe("bot [REDACTED] end");
    expect(redactStringSecrets(`bot ${discord} end`)).toBe("bot [REDACTED] end");
    expect(redactStringSecrets(`bot ${mfa} end`)).toBe("bot [REDACTED] end");
    expect(findSecrets({ note: telegram })).toEqual([
      { path: "$.note", reason: "telegram-bot-token" },
    ]);
    expect(redactStringSecrets("order 123456789:short")).toBe("order 123456789:short");
    expect(redactStringSecrets("version 1.2.3")).toBe("version 1.2.3");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
