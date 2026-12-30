import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "cfut_" + "x".repeat(48),
  "cfat_" + "x".repeat(48),
  "cfk_" + "x".repeat(48),
  "cfoat_" + "x".repeat(48),
];

describe("redact.ts cloudflare-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("cloudflare-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
