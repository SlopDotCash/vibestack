import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "phx_" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2w3X4y5Z6";

describe("redact.ts posthog token", () => {
  it("redacts and detects a PostHog personal token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("posthog-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
