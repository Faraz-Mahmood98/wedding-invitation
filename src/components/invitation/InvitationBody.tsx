"use client";

import { useInvitationUI } from "./InvitationProvider";

/**
 * Keeps the invitation behind the tap-to-open gate out of the tab order and
 * away from screen readers until the guest opens it. Purely behavioural — the
 * opening screen itself is untouched.
 */
export function InvitationBody({ children }: { children: React.ReactNode }) {
  const { opened } = useInvitationUI();

  return (
    <div inert={!opened} aria-hidden={!opened}>
      {children}
    </div>
  );
}
