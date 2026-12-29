import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ck_9f2c7a1e4b8" + "d3056c9a2f7e1b4d6083a5c9f2e7b";

describe("redact.ts woocommerce token", () => {
  it("redacts and detects WooCommerce consumer keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("woocommerce-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
