import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";
const tokens = ["GOCSPX-"+"abcdefghijklmnopqrstuvwxyz0123456789_-AB"];
describe("redact.ts google-oauth-client-secret shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("google-oauth-client-secret");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
