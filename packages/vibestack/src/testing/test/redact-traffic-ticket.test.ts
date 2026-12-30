import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts traffic-ticket", () => {
  it("treats traffic-ticket as secret", () => {
    const payload = {
      "traffic_ticket_record": "hunter2secretvalue",
      "speeding_ticket_record": "hunter2secretvalue",
      "parking_ticket_record": "hunter2secretvalue",
      "toll_violation_record": "hunter2secretvalue",
      "trafficTicketRecord": "hunter2secretvalue",
      court_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["traffic_ticket_record"]).toBe("[REDACTED]");
    expect(scrubbed["speeding_ticket_record"]).toBe("[REDACTED]");
    expect(scrubbed["parking_ticket_record"]).toBe("[REDACTED]");
    expect(scrubbed["toll_violation_record"]).toBe("[REDACTED]");
    expect(scrubbed["trafficTicketRecord"]).toBe("[REDACTED]");
    expect(scrubbed.court_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?traffic_ticket_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?traffic_ticket_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-traffic-ticket-record": "hunter2secretvalue" })["x-traffic-ticket-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
