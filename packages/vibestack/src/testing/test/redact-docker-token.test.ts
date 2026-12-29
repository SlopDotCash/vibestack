import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "dckr_pat_0123456789abcdefghijklmnopqr";

describe("redact.ts docker token", () => {
  it("redacts and detects a Docker token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("docker-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
