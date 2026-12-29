import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "signkey-prod-0123456789abcdef012345678" + "9abcdef0123456789abcdef0123456789abcdef";

describe("redact.ts inngest token", () => {
  it("redacts and detects a Inngest token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("inngest-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
