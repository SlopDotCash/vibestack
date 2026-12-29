import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const alnum32 = "Ab3dEf6h" + "Ab3dEf6h" + "Ab3dEf6h" + "Ab3dEf6h";
const tokens = ["tr_prod_" + alnum32, "tr_dev_" + alnum32];

describe("redact.ts trigger-secret-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("trigger-secret-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
