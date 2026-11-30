import Image from "next/image";
import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent } from "@/lib/invitation";
import { formatEventDate, formatEventTime } from "@/lib/time";
import { LocalizedText } from "./LocalizedText";
import { InfoCard } from "./InfoCard";
import { PetalLayer } from "./anim/PetalLayer";

interface EventCardProps {
  dict: Messages;
  locale: Locale;
  timezone: string;
  event: InvitationEvent;
  guestType: GuestTypeName;
  index: number;
  total: number;
}

export function EventCard({
  dict,
  locale,
  timezone,
  event,
  guestType,
  index,
  total,
}: EventCardProps) {
  const isUr = locale === "ur";
  const seatLabel = dict.seats[guestType];

  return (
    <PetalLayer className="relative">
      <InfoCard className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative h-52 sm:h-full sm:min-h-[22rem]">
          {event.posterImage ? (
            <Image
              src={event.posterImage}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 672px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-rose via-deep-rose to-ink" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
          <span
            aria-hidden="true"
            className="absolute -bottom-5 right-4 font-display text-[7rem] leading-none text-cream/10"
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5">
            <span className="rounded-full border border-cream/50 bg-ink/30 px-3 py-1 text-[0.65rem] uppercase tracking-[0.25em] text-cream backdrop-blur-sm">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <span className="rounded-full border border-gold/50 bg-cream/90 px-3 py-1 text-xs font-medium text-deep-rose">
              {formatEventDate(event.date, timezone, locale)}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-6">
            <LocalizedText
              as="h3"
              value={event.title}
              locale={locale}
              className="font-display text-3xl text-cream sm:text-4xl"
            />
          </div>
        </div>

        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <p className="text-sm text-ink/75">
            {formatEventTime(event.startTime, locale)}{" "}
            <span className={isUr ? "text-urdu" : ""} dir={isUr ? "rtl" : undefined}>
              {dict.events.onwards}
            </span>
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="font-medium text-ink">{event.venueName}</p>
              <p
                dir={isUr ? "rtl" : undefined}
                lang={isUr ? "ur" : undefined}
                className="mt-1 text-sm leading-relaxed text-ink/60"
              >
                {event.address}
              </p>
            </div>

            <div className="flex flex-col gap-2 text-sm text-ink/70">
              {event.hostedBy ? (
                <p>
                  <span className="text-ink/50">{dict.events.hostedBy}: </span>
                  <LocalizedText value={event.hostedBy} locale={locale} />
                </p>
              ) : null}
              {event.dressNote ? (
                <p>
                  <span className="text-ink/50">{dict.events.dressCode}: </span>
                  {event.dressNote}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-2xl border border-gold/25 bg-blush/45 px-4 py-3 text-center">
            <span
              dir={isUr ? "rtl" : undefined}
              lang={isUr ? "ur" : undefined}
              className={`text-sm font-medium text-deep-rose ${isUr ? "text-urdu" : ""}`}
            >
              {seatLabel}
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {event.mapsUrl ? (
              <a
                href={event.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-deep-rose px-5 py-3 text-sm text-cream transition-colors hover:bg-ink"
              >
                {dict.events.openLocation}
              </a>
            ) : null}
            <button
              type="button"
              className="inline-flex flex-1 items-center justify-center rounded-full border border-deep-rose px-5 py-3 text-sm text-deep-rose transition-colors hover:bg-blush"
            >
              {dict.events.addToCalendar}
            </button>
          </div>
        </div>
      </InfoCard>
    </PetalLayer>
  );
}
