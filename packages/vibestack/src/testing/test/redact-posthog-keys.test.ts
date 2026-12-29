import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "phc_" + "0123456789abcdef0123456789abcdef0123456789a";

describe("redact.ts posthog-key shapes", () => {
  it("redacts and detects them by their known shape", () => {
    expect(redactStringSecrets(`token ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("posthog-key");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
