import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pdl_live_apikey_" + "01j9z8y7x6w5v4u3t2s1r0q9p8_a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5";

describe("redact.ts paddle token", () => {
  it("redacts and detects a Paddle token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("paddle-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
