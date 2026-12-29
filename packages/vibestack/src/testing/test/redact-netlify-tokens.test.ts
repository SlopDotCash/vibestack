import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "nfp_abcdefghij0123456789klmnopqrstuvwxyz";

describe("redact.ts netlify-token shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("netlify-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
