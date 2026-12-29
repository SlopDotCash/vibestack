import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens: readonly (readonly [string, string])[] = [
  ["gitlab-token", "glpat-" + "abcdefghijklmnopqrst"],
  ["huggingface-token", "hf_" + "abcdefghijklmnopqrstuvwxyz0123456789"],
  ["xai-key", "xai-" + "abcdefghijklmnopqrstuvwxyz0123456789"],
  ["sendgrid-key", "SG." + "abcdefghijklmnopqrstuv.abcdefghijklmnopqrstuvwxyz0123456789ABCDE"],
  ["telegram-bot-token", "123456789:" + "AAEabcdefghijklmnopqrstuvwxyz012345"],
];

describe("redact.ts provider token shapes", () => {
  it("redacts and detects provider tokens by their known shape", () => {
    for (const [name, token] of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain(name);
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
