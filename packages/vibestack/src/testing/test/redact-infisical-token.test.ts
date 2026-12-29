import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "st.123e4567-e89b-12d3-a456-426614174000." + "0123456789abcdef".repeat(2);

describe("redact.ts infisical token", () => {
  it("redacts and detects Infisical service tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("infisical-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
