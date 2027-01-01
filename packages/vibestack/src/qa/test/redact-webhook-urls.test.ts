import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact webhook urls and slack app tokens", () => {
  it("redacts bearer webhook urls and xapp tokens, keeps client urls", () => {
    const xapp = "xapp-1-A0123ABC-1234567890123-" + "abcdef0123456789".repeat(4);
    const slackHook =
      "https://hooks.slack.com/" + "services/T0123ABCDEF/B0123ABCDEF/abcdefghijklmnopqrstuvwx";
    const discordHook =
      "https://discord.com/" +
      "api/webhooks/123456789012345678/abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_abcd";
    expect(redactStringSecrets(`app ${xapp} end`)).toBe("app [REDACTED] end");
    expect(redactStringSecrets(`post to ${slackHook} please`)).toBe("post to [REDACTED] please");
    expect(redactStringSecrets(`post to ${discordHook} please`)).toBe("post to [REDACTED] please");
    expect(findSecrets({ note: slackHook })).toEqual([
      { path: "$.note", reason: "webhook-url" },
    ]);
    expect(redactStringSecrets("https://app.slack.com/client/T0123ABCDEF/C0123ABCDEF")).toBe(
      "https://app.slack.com/client/T0123ABCDEF/C0123ABCDEF",
    );
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
