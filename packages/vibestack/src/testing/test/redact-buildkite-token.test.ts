import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "bkua_9f2c7a1e4b" + "8d3056c9a2f7e1b4d6083a5c9f2e7b";

describe("redact.ts buildkite token", () => {
  it("redacts and detects Buildkite API tokens by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("buildkite-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
