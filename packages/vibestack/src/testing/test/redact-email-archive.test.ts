import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts email-archive", () => {
  it("treats email-archive as secret", () => {
    const payload = {
      "email_archive_record": "hunter2secretvalue",
      "inbox_message_record": "hunter2secretvalue",
      "sent_email_record": "hunter2secretvalue",
      "email_thread_content": "hunter2secretvalue",
      "emailArchiveRecord": "hunter2secretvalue",
      mailbox_provider: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["email_archive_record"]).toBe("[REDACTED]");
    expect(scrubbed["inbox_message_record"]).toBe("[REDACTED]");
    expect(scrubbed["sent_email_record"]).toBe("[REDACTED]");
    expect(scrubbed["email_thread_content"]).toBe("[REDACTED]");
    expect(scrubbed["emailArchiveRecord"]).toBe("[REDACTED]");
    expect(scrubbed.mailbox_provider).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?email_archive_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?email_archive_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-email-archive-record": "hunter2secretvalue" })["x-email-archive-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
