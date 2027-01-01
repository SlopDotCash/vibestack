import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact provider key patterns", () => {
  it("redacts provider-prefixed keys in strings and flags them when unredacted", () => {
    const samples = [
      "glpat-" + "0123456789abcdefghij",
      "GOCSPX-" + "0123456789abcdefghijklmnop",
      "SG." + "0123456789abcdef0123" + "." + "0123456789abcdef0123456789abcdef0123456789ab",
      "shpat_" + "0123456789abcdef0123456789abcdef",
      "gsk_" + "0123456789abcdefghijklmnopqrstuv",
    ];
    for (const sample of samples) {
      expect(redactStringSecrets(`key is ${sample} ok`)).toBe("key is [REDACTED] ok");
      expect(findSecrets(sample).length).toBeGreaterThan(0);
    }
    expect(redactStringSecrets("theme is dark")).toBe("theme is dark");
    expect(findSecrets("theme is dark")).toEqual([]);
  });
});
