import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent } from "@/lib/invitation";
import { EventShowcase } from "./EventShowcase";
import { SectionHeading } from "./SectionHeading";

interface EventsSectionProps {
  dict: Messages;
  locale: Locale;
  timezone: string;
  events: InvitationEvent[];
  guestType: GuestTypeName;
}

export function EventsSection({
  dict,
  locale,
  timezone,
  events,
  guestType,
}: EventsSectionProps) {
  if (events.length === 0) return null;

  return (
    <>
      <div className="px-5 pt-10 sm:pt-14">
        <SectionHeading title={dict.events.title} locale={locale} />
      </div>
      <EventShowcase
        dict={dict}
        locale={locale}
        timezone={timezone}
        events={events}
        guestType={guestType}
      />
    </>
  );
}
