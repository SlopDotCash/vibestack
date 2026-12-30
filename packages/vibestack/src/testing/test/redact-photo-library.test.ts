import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts photo-library", () => {
  it("treats photo-library as secret", () => {
    const payload = {
      "photo_library_record": "hunter2secretvalue",
      "private_photo_album": "hunter2secretvalue",
      "photo_metadata_record": "hunter2secretvalue",
      "deleted_photo_record": "hunter2secretvalue",
      "photoLibraryRecord": "hunter2secretvalue",
      album_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["photo_library_record"]).toBe("[REDACTED]");
    expect(scrubbed["private_photo_album"]).toBe("[REDACTED]");
    expect(scrubbed["photo_metadata_record"]).toBe("[REDACTED]");
    expect(scrubbed["deleted_photo_record"]).toBe("[REDACTED]");
    expect(scrubbed["photoLibraryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.album_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?photo_library_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?photo_library_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-photo-library-record": "hunter2secretvalue" })["x-photo-library-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
