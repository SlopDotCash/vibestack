import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "MTIzNDU2Nzg5MDEyMzQ1Njc4OTA." + "Ab1Cd2.a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u";

describe("redact.ts discord-bot token", () => {
  it("redacts and detects a Discord bot token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("discord-bot-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
