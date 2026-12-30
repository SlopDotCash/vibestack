import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts travel-itinerary", () => {
  it("treats travel-itinerary as secret", () => {
    const payload = {
      "travel_itinerary_record": "hunter2secretvalue",
      "flight_booking_record": "hunter2secretvalue",
      "hotel_reservation_record": "hunter2secretvalue",
      "vacation_itinerary_record": "hunter2secretvalue",
      "travelItineraryRecord": "hunter2secretvalue",
      airline_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["travel_itinerary_record"]).toBe("[REDACTED]");
    expect(scrubbed["flight_booking_record"]).toBe("[REDACTED]");
    expect(scrubbed["hotel_reservation_record"]).toBe("[REDACTED]");
    expect(scrubbed["vacation_itinerary_record"]).toBe("[REDACTED]");
    expect(scrubbed["travelItineraryRecord"]).toBe("[REDACTED]");
    expect(scrubbed.airline_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?travel_itinerary_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?travel_itinerary_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-travel-itinerary-record": "hunter2secretvalue" })["x-travel-itinerary-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
