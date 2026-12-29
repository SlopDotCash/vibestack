import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "shippo_live_0123456789abcd" + "ef0123456789abcdef01234567";

describe("redact.ts shippo token", () => {
  it("redacts and detects Shippo API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("shippo-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
