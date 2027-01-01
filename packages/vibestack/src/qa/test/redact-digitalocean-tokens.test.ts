import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact digitalocean tokens", () => {
  it("redacts dop/doo/dor v1 tokens, keeps short lookalikes", () => {
    const tail = "abcdef0123456789".repeat(4);
    for (const prefix of ["dop", "doo", "dor"]) {
      const token = `${prefix}_v1_${tail}`;
      expect(redactStringSecrets(`token ${token} end`)).toBe("token [REDACTED] end");
    }
    expect(findSecrets({ note: `dop_v1_${tail}` })).toEqual([
      { path: "$.note", reason: "digitalocean-token" },
    ]);
    expect(redactStringSecrets("dop_v1_short")).toBe("dop_v1_short");
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
