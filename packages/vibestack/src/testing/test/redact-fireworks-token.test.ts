import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "fw_" + "2xk9Ab3Cd5Ef7Gh9Jk2Mn4Pq6Rs8Tu";

describe("redact.ts fireworks token", () => {
  it("redacts and detects Fireworks API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("fireworks-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
