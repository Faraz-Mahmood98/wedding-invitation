import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent } from "@/lib/invitation";
import { EventCard } from "./EventCard";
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
    <section className="px-5 py-10 sm:py-14">
      <SectionHeading title={dict.events.title} locale={locale} />
      <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-6">
        {events.map((event, index) => (
          <EventCard
            key={event.id}
            dict={dict}
            locale={locale}
            timezone={timezone}
            event={event}
            guestType={guestType}
            index={index}
            total={events.length}
          />
        ))}
      </div>
    </section>
  );
}
