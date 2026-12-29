import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const alnum32 = "Ab3dEf6h" + "Ab3dEf6h" + "Ab3dEf6h" + "Ab3dEf6h";
const tokens = ["pcsk_" + alnum32 + "Ab3dEf6h"];

describe("redact.ts pinecone-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    for (const token of tokens) {
      expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
      expect(findSecrets(token).map((match) => match.reason)).toContain("pinecone-key");
      expect(findSecrets(redactStringSecrets(token))).toEqual([]);
    }
  });
});
