import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "md-" + "0123456789abcdef".repeat(2);

describe("redact.ts mandrill token", () => {
  it("redacts and detects Mandrill API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("mandrill-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
