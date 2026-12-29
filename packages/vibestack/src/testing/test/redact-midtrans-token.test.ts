import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "SB-Mid-server-" + "aB3dE5gH7jK9mN2pQ4sT6";

describe("redact.ts midtrans token", () => {
  it("redacts and detects Midtrans server keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("midtrans-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
