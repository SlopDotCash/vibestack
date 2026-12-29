import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "shpat_" + "0123456789abcdef".repeat(2),
  "shpca_" + "0123456789abcdef".repeat(2),
  "shppa_" + "0123456789abcdef".repeat(2),
  "shpss_" + "0123456789abcdef".repeat(2),
];

describe("redact.ts shopify token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("shopify-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
