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

export function EventShowcase({
  dict,
  locale,
  timezone,
  events,
  guestType,
}: EventShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const isUr = locale === "ur";

  const syncActive = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || events.length === 0) return;

    const index = Math.round(el.scrollTop / el.clientHeight);
    setActive(Math.max(0, Math.min(events.length - 1, index)));
  }, [events.length]);

  const goTo = useCallback(
    (index: number) => {
      const el = scrollerRef.current;
      if (!el || events.length === 0) return;

      const target = Math.max(0, Math.min(events.length - 1, index));
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      el.scrollTo({
        top: target * el.clientHeight,
        behavior: reduce ? "auto" : "smooth",
      });
      setActive(target);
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
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      video.muted = true;
      if (index !== active || !inView || reduceMotion) {
        video.pause();
        return;
      }
      const playback = video.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch(() => {});
      }
    });
  }, [active, inView, reduceMotion]);

  useEffect(() => {
    const videos = videoRefs.current;
    return () => videos.forEach((video) => video?.pause());
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative left-1/2 w-screen -translate-x-1/2"
      aria-label={dict.events.title}
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={scrollerRef}
        onScroll={syncActive}
        tabIndex={0}
        className="relative h-[100svh] overflow-y-auto overscroll-x-contain snap-y snap-mandatory [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold [&::-webkit-scrollbar]:hidden"
      >
        {events.map((event, index) => {
          const seatLabel = dict.seats[guestType];
          const counter = `${pad(index + 1)} / ${pad(events.length)}`;

          return (
            <article
              key={event.id}
              id={`event-${event.id}`}
              aria-label={`${counter} — ${event.title[locale]}`}
              aria-roledescription="slide"
              className="relative flex h-[100svh] snap-start snap-always flex-col justify-end overflow-hidden"
            >
              <div className="absolute inset-0">
                {event.posterImage ? (
                  <Image
                    src={event.posterImage}
                    alt=""
                    fill
                    sizes="100vw"
                    priority={index === 0}
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-rose via-deep-rose to-ink" />
                )}
                {event.videoUrl && !reduceMotion ? (
                  <video
                    ref={(node) => {
                      videoRefs.current[index] = node;
                    }}
                    src={event.videoUrl}
                    poster={event.posterImage ?? undefined}
                    autoPlay={index === 0}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    tabIndex={-1}
                    disablePictureInPicture
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/30 to-ink/90"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-10 left-2 font-display text-[9rem] leading-none text-cream/10 sm:text-[14rem]"
                >
                  {pad(index + 1)}
                </span>
              </div>

              <div className="relative mx-auto w-full max-w-2xl px-5 pb-12 pr-14 pt-20 sm:px-5 sm:pb-16 sm:pr-14 sm:pt-24 lg:pr-5">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <span className="shrink-0 rounded-full border border-cream/45 bg-ink/35 px-3 py-1 text-[0.65rem] uppercase tracking-[0.28em] text-cream backdrop-blur-sm">
                    {counter}
                  </span>
                  <span
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className={`rounded-full border border-gold/60 bg-cream/90 px-3 py-1 text-xs font-medium text-deep-rose ${isUr ? "text-urdu" : ""}`}
                  >
                    {formatEventDate(event.date, timezone, locale)}
                  </span>
                </div>

                <InfoCard className="px-5 py-7 text-center sm:px-9 sm:py-9">
                  <LocalizedText
                    as="h3"
                    value={event.title}
                    locale={locale}
                    className="font-display text-3xl text-deep-rose sm:text-4xl"
                  />
                  <Ornament className="mt-3" />

                  <p className="mt-5 text-sm text-ink/75">
                    {formatEventTime(event.startTime, locale)}{" "}
                    <span
                      className={isUr ? "text-urdu" : ""}
                      dir={isUr ? "rtl" : undefined}
                    >
                      {dict.events.onwards}
                    </span>
                  </p>

                  <p className="mt-4 font-medium text-ink">{event.venueName}</p>
                  <p
                    dir={isUr ? "rtl" : undefined}
                    lang={isUr ? "ur" : undefined}
                    className="mt-1 text-sm leading-relaxed text-ink/60"
                  >
                    {event.address}
                  </p>

                  {(event.hostedBy || event.dressNote) && (
                    <div className="mt-4 flex flex-col gap-2 text-sm text-ink/70">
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

                  <div className="mt-5 rounded-2xl border border-gold/25 bg-blush/45 px-4 py-3 text-sm font-medium text-deep-rose">
                    <span
                      dir={isUr ? "rtl" : undefined}
                      lang={isUr ? "ur" : undefined}
                      className={isUr ? "text-urdu" : ""}
                    >
                      {seatLabel}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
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
                </InfoCard>
              </div>
            </article>
          );
        })}
      </div>

      <nav
        aria-label={dict.events.title}
        className="pointer-events-none absolute inset-y-0 right-2 z-20 flex items-center sm:right-3"
      >
        <div className="pointer-events-auto flex flex-col gap-2">
          {events.map((event, index) => (
            <button
              key={event.id}
              type="button"
              aria-controls={`event-${event.id}`}
              aria-current={active === index ? "step" : undefined}
              aria-label={`${pad(index + 1)} / ${pad(events.length)}`}
              onClick={() => goTo(index)}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-[0.6rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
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
    </section>
  );
}
