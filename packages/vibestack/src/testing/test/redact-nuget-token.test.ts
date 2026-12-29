import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "oy2xk9qm2zp7rt4vw8ny3bc" + "6df1gh5jk0ls9qw2er5ty8u";

describe("redact.ts nuget token", () => {
  it("redacts and detects NuGet API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("nuget-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
