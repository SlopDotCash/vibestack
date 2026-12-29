import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "PK" + "AB3DE5GH7JK9MN2PQR";

describe("redact.ts alpaca token", () => {
  it("redacts and detects Alpaca API key IDs by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("alpaca-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
