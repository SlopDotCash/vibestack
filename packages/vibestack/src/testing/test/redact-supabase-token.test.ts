import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sbp_0123456789abcdef01" + "23456789abcdef01234567";

describe("redact.ts supabase token", () => {
  it("redacts and detects a Supabase token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("supabase-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
