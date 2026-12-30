import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts calendar-event", () => {
  it("treats calendar-event as secret", () => {
    const payload = {
      "calendar_event_record": "hunter2secretvalue",
      "meeting_invite_record": "hunter2secretvalue",
      "appointment_history_record": "hunter2secretvalue",
      "reminder_list_record": "hunter2secretvalue",
      "calendarEventRecord": "hunter2secretvalue",
      calendar_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["calendar_event_record"]).toBe("[REDACTED]");
    expect(scrubbed["meeting_invite_record"]).toBe("[REDACTED]");
    expect(scrubbed["appointment_history_record"]).toBe("[REDACTED]");
    expect(scrubbed["reminder_list_record"]).toBe("[REDACTED]");
    expect(scrubbed["calendarEventRecord"]).toBe("[REDACTED]");
    expect(scrubbed.calendar_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?calendar_event_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?calendar_event_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-calendar-event-record": "hunter2secretvalue" })["x-calendar-event-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
