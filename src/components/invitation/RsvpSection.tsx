"use client";

import { useState } from "react";
import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent, RsvpStatusName } from "@/lib/invitation";
import { MAX_FAMILY_SEATS } from "@/lib/rsvp";
import { pick } from "@/lib/types";
import { LocalizedText } from "./LocalizedText";
import { InfoCard } from "./InfoCard";
import { SectionHeading } from "./SectionHeading";

type Status = RsvpStatusName;

interface Entry {
  status: Status;
  seats: number;
  dietary: string;
  message: string;
  submitted: boolean;
  saving: boolean;
  error: boolean;
}

interface RsvpSectionProps {
  dict: Messages;
  locale: Locale;
  events: InvitationEvent[];
  guestType: GuestTypeName;
  weddingSlug: string;
  guestSlug: string;
}

const FIELD_CLASS =
  "min-h-11 w-full rounded-xl border border-gold/30 bg-white/70 px-3 py-2 text-ink shadow-sm transition-colors placeholder:text-ink/35 focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-deep-rose/25";

function maxSeats(event: InvitationEvent): number {
  return event.seatsAllowed ?? MAX_FAMILY_SEATS;
}

function initialEntry(event: InvitationEvent): Entry {
  const rsvp = event.rsvp;
  return {
    status: rsvp?.status ?? "yes",
    seats: rsvp?.seatsConfirmed ?? Math.max(1, Math.min(event.seatsAllowed ?? 1, maxSeats(event))),
    dietary: rsvp?.dietaryNotes ?? "",
    message: rsvp?.message ?? "",
    submitted: rsvp !== null,
    saving: false,
    error: false,
  };
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4">
      <path
        d="m5 12.5 4.5 4.5L19 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RsvpSection({
  dict,
  locale,
  events,
  guestType,
  weddingSlug,
  guestSlug,
}: RsvpSectionProps) {
  const isUr = locale === "ur";
  const statusLabels: Array<{ value: Status; label: string }> = [
    { value: "yes", label: dict.rsvp.yes },
    { value: "no", label: dict.rsvp.no },
    { value: "maybe", label: dict.rsvp.maybe },
  ];

  const [entries, setEntries] = useState<Record<string, Entry>>(() =>
    Object.fromEntries(events.map((event) => [event.id, initialEntry(event)])),
  );

  if (events.length === 0) return null;

  const update = (id: string, patch: Partial<Entry>) =>
    setEntries((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));

  const onStatusKeyDown = (
    keyboardEvent: React.KeyboardEvent<HTMLButtonElement>,
    eventId: string,
    index: number,
    event: InvitationEvent,
  ) => {
    const direction =
      keyboardEvent.key === "ArrowRight" || keyboardEvent.key === "ArrowDown"
        ? 1
        : keyboardEvent.key === "ArrowLeft" || keyboardEvent.key === "ArrowUp"
          ? -1
          : 0;
    if (!direction) return;

    keyboardEvent.preventDefault();
    const next = (index + direction + statusLabels.length) % statusLabels.length;
    update(eventId, { status: statusLabels[next].value });
    document.getElementById(`rsvp-${event.id}-${statusLabels[next].value}`)?.focus();
  };

  const submit = async (event: InvitationEvent) => {
    const entry = entries[event.id];
    update(event.id, { saving: true, error: false });

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingSlug,
          guestSlug,
          eventId: event.id,
          status: entry.status,
          seatsConfirmed: entry.status === "no" ? 0 : entry.seats,
          dietaryNotes: entry.dietary,
          message: entry.message,
        }),
      });
      if (!response.ok) throw new Error("request failed");
      update(event.id, { saving: false, submitted: true });
    } catch {
      update(event.id, { saving: false, error: true });
    }
  };

  return (
    <section className="px-5 py-10 sm:py-14">
      <SectionHeading title={dict.rsvp.title} locale={locale} />
      <p
        dir={isUr ? "rtl" : undefined}
        lang={isUr ? "ur" : undefined}
        className={`mt-3 text-center text-sm text-ink/70 ${isUr ? "text-urdu" : ""}`}
      >
        {dict.seats[guestType]}
      </p>

      <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-5">
        {events.map((event) => {
          const entry = entries[event.id];
          const max = maxSeats(event);
          const eventTitle = pick(event.title, locale);

          return (
            <InfoCard key={event.id} className="p-5 sm:p-7">
              <LocalizedText
                as="h3"
                value={event.title}
                locale={locale}
                className="text-balance font-display text-xl text-deep-rose sm:text-2xl"
              />

              {entry.submitted ? (
                <div
                  role="status"
                  className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-gold/30 bg-blush/45 px-4 py-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep-rose text-cream">
                    <CheckIcon />
                  </span>
                  <p
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className={`min-w-0 flex-1 text-sm text-deep-rose ${isUr ? "text-urdu" : ""}`}
                  >
                    {dict.rsvp.submitted}
                  </p>
                  <button
                    type="button"
                    onClick={() => update(event.id, { submitted: false })}
                    className="min-h-11 shrink-0 rounded-full px-2 text-sm font-medium text-deep-rose underline decoration-deep-rose/40 underline-offset-4 transition-colors hover:decoration-deep-rose focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose"
                  >
                    {dict.rsvp.update}
                  </button>
                </div>
              ) : (
                <form
                  className="mt-4 flex flex-col gap-4"
                  aria-busy={entry.saving}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submit(event);
                  }}
                >
                  <div
                    role="radiogroup"
                    aria-label={`${dict.rsvp.title} — ${eventTitle}`}
                    className="grid grid-cols-3 gap-2"
                  >
                    {statusLabels.map((option, index) => {
                      const active = entry.status === option.value;
                      return (
                        <button
                          key={option.value}
                          id={`rsvp-${event.id}-${option.value}`}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          tabIndex={active ? 0 : -1}
                          onClick={() => update(event.id, { status: option.value })}
                          onKeyDown={(keyboardEvent) =>
                            onStatusKeyDown(keyboardEvent, event.id, index, event)
                          }
                          className={`min-h-11 rounded-full border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                            active
                              ? "border-deep-rose bg-deep-rose text-cream"
                              : "border-gold/40 bg-white/30 text-deep-rose hover:bg-blush/50"
                          } ${isUr ? "text-urdu" : ""}`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {entry.status !== "no" ? (
                    <>
                      {max > 1 ? (
                        <label className="flex items-center justify-between gap-3 text-sm text-ink/80">
                          <span
                            dir={isUr ? "rtl" : undefined}
                            lang={isUr ? "ur" : undefined}
                            className={isUr ? "text-urdu" : undefined}
                          >
                            {dict.rsvp.seats}
                          </span>
                          <select
                            name={`seats-${event.id}`}
                            value={entry.seats}
                            onChange={(e) =>
                              update(event.id, { seats: Number(e.target.value) })
                            }
                            className={`${FIELD_CLASS} max-w-24`}
                          >
                            {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}

                      <label className="flex flex-col gap-1 text-sm text-ink/80">
                        <span
                          dir={isUr ? "rtl" : undefined}
                          lang={isUr ? "ur" : undefined}
                          className={isUr ? "text-urdu" : undefined}
                        >
                          {dict.rsvp.dietary}
                        </span>
                        <input
                          type="text"
                          name={`dietary-${event.id}`}
                          value={entry.dietary}
                          onChange={(e) =>
                            update(event.id, { dietary: e.target.value })
                          }
                          className={FIELD_CLASS}
                        />
                      </label>
                    </>
                  ) : null}

                  <label className="flex flex-col gap-1 text-sm text-ink/80">
                    <span
                      dir={isUr ? "rtl" : undefined}
                      lang={isUr ? "ur" : undefined}
                      className={isUr ? "text-urdu" : undefined}
                    >
                      {dict.rsvp.message}
                    </span>
                    <textarea
                      rows={2}
                      name={`message-${event.id}`}
                      value={entry.message}
                      onChange={(e) => update(event.id, { message: e.target.value })}
                      className={FIELD_CLASS}
                    />
                  </label>

                  {entry.error ? (
                    <p
                      role="alert"
                      dir={isUr ? "rtl" : undefined}
                      lang={isUr ? "ur" : undefined}
                      className={`text-sm text-deep-rose ${isUr ? "text-urdu" : ""}`}
                    >
                      {dict.rsvp.error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={entry.saving}
                    className={`min-h-12 rounded-full bg-deep-rose px-5 py-3 text-sm text-cream transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-wait disabled:opacity-60 ${isUr ? "text-urdu" : ""}`}
                  >
                    {entry.saving ? dict.rsvp.sending : dict.rsvp.submit}
                  </button>
                </form>
              )}
            </InfoCard>
          );
        })}
      </div>
    </section>
  );
}
