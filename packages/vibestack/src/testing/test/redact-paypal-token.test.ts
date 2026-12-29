import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "access_token$production$Xk9Qm2Zp7Rt4" + "Vw8N$0123456789abcdef0123456789abcdef";

describe("redact.ts paypal token", () => {
  it("redacts and detects PayPal/Braintree access tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("paypal-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
