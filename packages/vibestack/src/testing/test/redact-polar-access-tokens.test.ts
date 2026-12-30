import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "polar_oat_" + "x".repeat(40),
  "polar_at_u_" + "x".repeat(40),
  "polar_at_o_" + "x".repeat(40),
];

describe("redact.ts polar-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("polar-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
