import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "bpk-" + "0123456789abcdef".repeat(2);

describe("redact.ts builder token", () => {
  it("redacts and detects Builder.io private API keys by their known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("builder-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
