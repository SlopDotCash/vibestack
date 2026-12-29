import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens: readonly (readonly [string, string])[] = [
  ["digitalocean-token", "dop_v1_" + "a1b2c3d4e5f6".repeat(5) + "a1b2"],
  ["supabase-token", "sbp_" + "0123456789abcdef".repeat(2) + "01234567"],
  ["supabase-token", "sb_secret_" + "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"],
];

describe("redact.ts digitalocean and supabase token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const [name, token] of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain(name);
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
