import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sdk-01234567-" + "89ab-cdef-0123-456789abcdef";

describe("redact.ts launchdarkly token", () => {
  it("redacts and detects LaunchDarkly SDK keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("launchdarkly-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
