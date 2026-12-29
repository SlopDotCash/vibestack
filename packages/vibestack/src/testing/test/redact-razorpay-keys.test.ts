import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "rzp_live_" + "0123456789abcd";

describe("redact.ts razorpay-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("razorpay-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
