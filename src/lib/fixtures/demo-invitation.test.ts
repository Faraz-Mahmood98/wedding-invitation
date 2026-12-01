import { describe, expect, it } from "vitest";
import { DEMO_DEFAULT_GUEST, getDemoInvitation } from "./demo-invitation";

describe("demo invitation fixture", () => {
  it("gives the default guest all three seeded events", () => {
    const invitation = getDemoInvitation(DEMO_DEFAULT_GUEST);
    expect(invitation.events.map((event) => event.id)).toEqual([
      "evt-qawwali",
      "evt-baraat",
      "evt-walima",
    ]);
  });

  it("keeps the pre-filled RSVP attached to the matching event", () => {
    const invitation = getDemoInvitation(DEMO_DEFAULT_GUEST);
    expect(invitation.events[0].rsvp?.status).toBe("yes");
    expect(invitation.events[0].seatsAllowed).toBe(2);
  });
});
