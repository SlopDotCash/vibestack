import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "glsa_0123456789abcdefghijklmnopqrstuv_01234567";

describe("redact.ts grafana token", () => {
  it("redacts and detects a Grafana token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("grafana-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
