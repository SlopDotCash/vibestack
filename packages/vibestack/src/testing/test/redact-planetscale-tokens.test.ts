import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pscale_tkn_" + "0123456789abcdef0123456789abcdef0123456789a";

describe("redact.ts planetscale-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("planetscale-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
