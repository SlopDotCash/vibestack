import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets, redactUrl } from "../../redact.ts";

const hooks = [
  "https://hooks.slack.com/services/" + "T0123ABCD/B0123EFGH/abcdefghijklmnopqrstuvwx",
  "https://discord.com/api/webhooks/" + "123456789012345678/AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcd",
  "https://hooks.zapier.com/hooks/catch/" + "1234567/abcdefg/",
];

describe("redact.ts incoming webhook urls", () => {
  it("redacts and detects the secret path of an incoming webhook url", () => {
    for (const hook of hooks) {
      const secret = hook.split("/").at(-1) || hook.split("/").at(-2) || "";
      expect(redactStringSecrets(`curl ${hook} done`)).not.toContain(secret);
      expect(redactUrl(hook)).not.toContain(secret);
      expect(findSecrets(hook).map((match) => match.reason)).toContain("incoming-webhook-url");
      expect(findSecrets(redactStringSecrets(hook))).toEqual([]);
    }
  });
});
