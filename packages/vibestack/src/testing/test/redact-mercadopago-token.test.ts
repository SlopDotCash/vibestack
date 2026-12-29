import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "APP_USR-1234567890123456-010112-" + "aB3dE5gH7jK9mN2pQ4sT6vW8" + "-123456789";

describe("redact.ts mercadopago token", () => {
  it("redacts and detects Mercado Pago access tokens by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mercadopago-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
