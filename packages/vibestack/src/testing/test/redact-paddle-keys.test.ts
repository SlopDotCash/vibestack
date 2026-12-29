import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pdl_live_apikey_01gtgztp8fpchantd4" + "g1wrksa3_abcdefghij0123456789kl_AQO";

describe("redact.ts paddle-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("paddle-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
