import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "APP_USR-" + "0".repeat(16) + "-" + "0".repeat(6) + "-" + "x".repeat(32) + "-" + "0".repeat(9),
];

describe("redact.ts mercadopago-access-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mercadopago-access-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
