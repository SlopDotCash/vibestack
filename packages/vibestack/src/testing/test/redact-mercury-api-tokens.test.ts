import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const tokens = [
  "secret-token:mercury_production_wma_"+"abcdefghij0123456789klmnopqrstuv_yrucrem",
  "secret-token:mercury_sandbox_wma_"+"abcdefghij0123456789klmnopqrstuv_yrucrem",
];

describe("redact.ts mercury-api-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("mercury-api-token");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
