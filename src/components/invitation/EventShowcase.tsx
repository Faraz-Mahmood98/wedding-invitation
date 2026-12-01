"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent } from "@/lib/invitation";
import { buildEventIcs, eventIcsFilename } from "@/lib/calendar";
import { formatEventDate, formatEventTime } from "@/lib/time";
import { pick } from "@/lib/types";
import { LocalizedText } from "./LocalizedText";
import { InfoCard } from "./InfoCard";
import { Ornament } from "./Ornament";

interface EventShowcaseProps {
  dict: Messages;
  locale: Locale;
  timezone: string;
  events: InvitationEvent[];
  guestType: GuestTypeName;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// One shared backdrop for the whole showcase: a Pakistani wedding ring
// exchange. Free stock media from Pexels (Pexels License), by Tauseef Kazmi.
const SHOWCASE_BACKGROUND = {
  poster:
    "https://images.pexels.com/videos/38650067/pexels-photo-38650067.jpeg?auto=compress&cs=tinysrgb&w=1600",
  video:
    "https://videos.pexels.com/video-files/38650067/16415910_1920_1080_60fps.mp4",
};

function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect
        x="3.5"
        y="5"
        width="17"
        height="15.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M3.5 9.5h17M8 3.5v3M16 3.5v3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="m5 12.5 4.5 4.5L19 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EventShowcase({
  dict,
  locale,
  timezone,
  events,
  guestType,
}: EventShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const slideRefs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  // null until we know the user's motion preference, so reduced-motion guests
  // never download the video in the first place.
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [calendarReady, setCalendarReady] = useState<string | null>(null);
  const isUr = locale === "ur";
  const seatLabel = dict.seats[guestType];

  const goTo = useCallback(
    (index: number) => {
      const targetIndex = Math.max(0, Math.min(events.length - 1, index));
      const target = slideRefs.current[targetIndex];
      if (!target) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
      setActive(targetIndex);
    },
    [events.length],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      let target: number;

      switch (event.key) {
        case "ArrowDown":
        case "PageDown":
          target = active + 1;
          break;
        case "ArrowUp":
        case "PageUp":
          target = active - 1;
          break;
        case "Home":
          target = 0;
          break;
        case "End":
          target = events.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      goTo(target);
    },
    [active, events.length, goTo],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;

    if (inView && !reduceMotion) {
      const playback = video.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch(() => {});
      }
      return;
    }

    video.pause();
  }, [inView, reduceMotion]);

  // Track which event is nearest the middle of the viewport. The page scrolls
  // normally; only this index (and the cards) changes, never the backdrop.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const viewportCenter = window.innerHeight / 2;
      let best = -1;
      let bestDistance = Number.POSITIVE_INFINITY;

      slideRefs.current.forEach((slide, index) => {
        if (!slide) return;

        const rect = slide.getBoundingClientRect();
        const visible =
          Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
        if (visible <= 0) return;

        const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });

      if (best >= 0) {
        setActive((current) => (current === best ? current : best));
      }
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [events.length]);

  // Clear the "calendar ready" confirmation without leaving a timer behind.
  useEffect(() => {
    if (!calendarReady) return;
    const timer = window.setTimeout(() => setCalendarReady(null), 2600);
    return () => window.clearTimeout(timer);
  }, [calendarReady]);

  const addToCalendar = useCallback(
    (event: InvitationEvent) => {
      const description = [
        pick(event.hostedBy, locale)
          ? `${dict.events.hostedBy}: ${pick(event.hostedBy, locale)}`
          : null,
        event.dressNote
          ? `${dict.events.dressCode}: ${event.dressNote}`
          : null,
      ]
        .filter(Boolean)
        .join("\n");

      const ics = buildEventIcs(event, {
        timezone,
        locale,
        description,
      });

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = eventIcsFilename(event, locale);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setCalendarReady(event.id);
    },
    [dict, locale, timezone],
  );

  return (
    <section
      ref={sectionRef}
      className="event-showcase relative left-1/2 w-screen -translate-x-1/2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold/70"
      aria-label={dict.events.title}
      aria-roledescription={events.length > 1 ? "carousel" : undefined}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* This layer is sticky, so it stays pinned for the full run of events. */}
      <div
        aria-hidden="true"
        className="sticky top-0 z-0 h-[var(--showcase-height)] overflow-hidden bg-ink"
      >
        <Image
          src={SHOWCASE_BACKGROUND.poster}
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover object-center"
        />
        {reduceMotion === false ? (
          <video
            ref={videoRef}
            src={SHOWCASE_BACKGROUND.video}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            disablePictureInPicture
            onCanPlay={() => setVideoReady(true)}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/40 to-ink/90" />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 15%, rgba(201,163,91,0.14) 0%, rgba(74,44,47,0) 60%)",
          }}
        />
        <span className="pointer-events-none absolute -bottom-8 left-1 select-none font-display text-[8rem] leading-none text-cream/10 sm:-bottom-10 sm:left-2 sm:text-[14rem]">
          {pad(active + 1)}
        </span>
      </div>

      {/* Event cards scroll over the sticky stage on normal page scroll. */}
      <div className="relative z-10 -mt-[var(--showcase-height)]">
        {events.length > 1 ? (
          <nav
            aria-label={dict.events.title}
            className="pointer-events-none sticky top-0 z-30 flex h-0 justify-end"
          >
            <div className="pointer-events-none flex h-[var(--showcase-height)] flex-col justify-center gap-2 pr-2 sm:pr-3">
              {events.map((event, index) => (
                <button
                  key={event.id}
                  type="button"
                  aria-controls={`event-${event.id}`}
                  aria-current={active === index ? "step" : undefined}
                  aria-label={`${pad(index + 1)} / ${pad(events.length)} — ${pick(event.title, locale)}`}
                  onClick={() => goTo(index)}
                  className={`pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border text-[0.62rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    active === index
                      ? "border-cream bg-cream text-deep-rose"
                      : "border-cream/60 bg-ink/30 text-cream hover:bg-cream/20"
                  }`}
                >
                  {pad(index + 1)}
                </button>
              ))}
            </div>
          </nav>
        ) : null}

        {events.map((event, index) => {
          const counter = `${pad(index + 1)} / ${pad(events.length)}`;
          const mapsHref =
            event.mapsUrl ??
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${event.venueName}, ${event.address}`,
            )}`;
          const isReady = calendarReady === event.id;

          return (
            <article
              key={event.id}
              id={`event-${event.id}`}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              aria-label={`${counter} — ${pick(event.title, locale)}`}
              aria-roledescription="slide"
              className="relative flex min-h-[var(--showcase-height)] flex-col justify-end"
            >
              <div className="mx-auto w-full max-w-2xl px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pr-12 pt-12 sm:px-5 sm:pb-16 sm:pr-14 sm:pt-24 lg:pr-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
                  <span className="shrink-0 rounded-full border border-cream/45 bg-ink/35 px-3 py-1 text-[0.65rem] uppercase tracking-[0.28em] text-cream backdrop-blur-sm">
                    {counter}
                  </span>
                  <span
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className={`rounded-full border border-gold/60 bg-cream/90 px-3 py-1 text-[0.65rem] font-medium text-deep-rose sm:text-xs ${isUr ? "text-urdu" : ""}`}
                  >
                    {formatEventDate(event.date, timezone, locale)}
                  </span>
                </div>

                <InfoCard className="px-4 py-5 text-center sm:px-9 sm:py-8">
                  <p
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className={`text-[0.62rem] uppercase tracking-[0.3em] text-gold-ink ${isUr ? "text-urdu" : ""}`}
                  >
                    {seatLabel}
                  </p>

                  <LocalizedText
                    as="h3"
                    value={event.title}
                    locale={locale}
                    className="mt-2 text-balance font-display text-[1.7rem] leading-tight text-deep-rose sm:text-4xl"
                  />

                  <Ornament className="mt-2 sm:mt-3" />

                  <p
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className={`mt-3 text-xs text-ink/75 sm:mt-4 sm:text-sm ${isUr ? "text-urdu" : ""}`}
                  >
                    {formatEventTime(event.startTime, locale)}{" "}
                    <span className="text-ink/70">{dict.events.onwards}</span>
                  </p>

                  <div className="mt-3 sm:mt-4">
                    <p className="text-[0.95rem] font-medium text-ink sm:text-base">
                      {event.venueName}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink/70 sm:text-sm">
                      {event.address}
                    </p>
                  </div>

                  {(event.hostedBy || event.dressNote) && (
                    <div className="mx-auto mt-3 flex max-w-sm flex-col gap-1 text-xs text-ink/70 sm:mt-4 sm:text-sm">
                      {event.hostedBy ? (
                        <p
                          dir={isUr ? "rtl" : undefined}
                          lang={isUr ? "ur" : undefined}
                          className={isUr ? "text-urdu" : undefined}
                        >
                          <span className="text-ink/70">
                            {dict.events.hostedBy}:{" "}
                          </span>
                          <LocalizedText value={event.hostedBy} locale={locale} />
                        </p>
                      ) : null}
                      {event.dressNote ? (
                        <p>
                          <span
                            dir={isUr ? "rtl" : undefined}
                            lang={isUr ? "ur" : undefined}
                            className={
                              isUr ? "text-urdu" : "text-ink/70"
                            }
                          >
                            {dict.events.dressCode}:{" "}
                          </span>
                          {event.dressNote}
                        </p>
                      ) : null}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3">
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-deep-rose px-3 py-2 text-[0.7rem] text-cream transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:text-sm"
                    >
                      <PinIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className={isUr ? "text-urdu" : undefined}>
                        {dict.events.openLocation}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => addToCalendar(event)}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-deep-rose px-3 py-2 text-[0.7rem] text-deep-rose transition-colors hover:bg-blush focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:text-sm"
                    >
                      {isReady ? (
                        <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className={isUr ? "text-urdu" : undefined}>
                        {isReady
                          ? dict.events.calendarReady
                          : dict.events.addToCalendar}
                      </span>
                    </button>
                  </div>
                  <span role="status" aria-live="polite" className="sr-only">
                    {isReady ? dict.events.calendarReady : ""}
                  </span>
                </InfoCard>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
