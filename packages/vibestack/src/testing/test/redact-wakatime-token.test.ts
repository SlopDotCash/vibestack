import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "waka_01234567-89ab-c" + "def-0123-456789abcdef";

describe("redact.ts wakatime token", () => {
  it("redacts and detects WakaTime API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("wakatime-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
