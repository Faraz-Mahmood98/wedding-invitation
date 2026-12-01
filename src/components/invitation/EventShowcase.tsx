"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale, Messages } from "@/lib/i18n";
import type { GuestTypeName, InvitationEvent } from "@/lib/invitation";
import { formatEventDate, formatEventTime } from "@/lib/time";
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
  const [reduceMotion, setReduceMotion] = useState(false);
  const isUr = locale === "ur";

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

  return (
    <section
      ref={sectionRef}
      className="event-showcase relative left-1/2 w-screen -translate-x-1/2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold/70"
      aria-label={dict.events.title}
      aria-roledescription="carousel"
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
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {!reduceMotion ? (
          <video
            ref={videoRef}
            src={SHOWCASE_BACKGROUND.video}
            poster={SHOWCASE_BACKGROUND.poster}
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            disablePictureInPicture
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/40 to-ink/90" />
        <span className="pointer-events-none absolute -bottom-8 left-1 select-none font-display text-[8rem] leading-none text-cream/10 sm:-bottom-10 sm:left-2 sm:text-[14rem]">
          {pad(active + 1)}
        </span>
      </div>

      {/* Event cards scroll over the sticky stage on normal page scroll. */}
      <div className="relative z-10 -mt-[var(--showcase-height)]">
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
                aria-label={`${pad(index + 1)} / ${pad(events.length)}`}
                onClick={() => goTo(index)}
                className={`pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full border text-[0.6rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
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

        {events.map((event, index) => {
          const seatLabel = dict.seats[guestType];
          const counter = `${pad(index + 1)} / ${pad(events.length)}`;

          return (
            <article
              key={event.id}
              id={`event-${event.id}`}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              aria-label={`${counter} — ${event.title[locale]}`}
              aria-roledescription="slide"
              className="relative flex min-h-[var(--showcase-height)] flex-col justify-end"
            >
              <div className="mx-auto w-full max-w-2xl px-4 pb-10 pr-12 pt-16 sm:px-5 sm:pb-16 sm:pr-14 sm:pt-24 lg:pr-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5 sm:gap-3">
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

                <InfoCard className="px-4 py-6 text-center sm:px-9 sm:py-9">
                  <LocalizedText
                    as="h3"
                    value={event.title}
                    locale={locale}
                    className="font-display text-2xl text-deep-rose sm:text-4xl"
                  />
                  <Ornament className="mt-2 sm:mt-3" />

                  <p className="mt-3 text-xs text-ink/75 sm:mt-5 sm:text-sm">
                    {formatEventTime(event.startTime, locale)}{" "}
                    <span
                      className={isUr ? "text-urdu" : ""}
                      dir={isUr ? "rtl" : undefined}
                    >
                      {dict.events.onwards}
                    </span>
                  </p>

                  <p className="mt-3 font-medium text-ink sm:mt-4">
                    {event.venueName}
                  </p>
                  <p
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className="mt-1 text-xs leading-relaxed text-ink/60 sm:text-sm"
                  >
                    {event.address}
                  </p>

                  {(event.hostedBy || event.dressNote) && (
                    <div className="mt-3 flex flex-col gap-1.5 text-xs text-ink/70 sm:mt-4 sm:gap-2 sm:text-sm">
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
                  )}

                  <div className="mt-4 rounded-2xl border border-gold/25 bg-blush/45 px-3 py-2.5 text-xs font-medium text-deep-rose sm:mt-5 sm:px-4 sm:py-3 sm:text-sm">
                    <span
                      dir={isUr ? "rtl" : undefined}
                      lang={isUr ? "ur" : undefined}
                      className={isUr ? "text-urdu" : ""}
                    >
                      {seatLabel}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:gap-3">
                    {event.mapsUrl ? (
                      <a
                        href={event.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center rounded-full bg-deep-rose px-4 py-2.5 text-xs text-cream transition-colors hover:bg-ink sm:px-5 sm:py-3 sm:text-sm"
                      >
                        {dict.events.openLocation}
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="inline-flex flex-1 items-center justify-center rounded-full border border-deep-rose px-4 py-2.5 text-xs text-deep-rose transition-colors hover:bg-blush sm:px-5 sm:py-3 sm:text-sm"
                    >
                      {dict.events.addToCalendar}
                    </button>
                  </div>
                </InfoCard>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
