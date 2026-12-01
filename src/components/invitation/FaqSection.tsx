import type { Locale, Messages } from "@/lib/i18n";
import type { InvitationFaq } from "@/lib/invitation";
import { LocalizedText } from "./LocalizedText";
import { InfoCard } from "./InfoCard";
import { SectionHeading } from "./SectionHeading";

interface FaqSectionProps {
  dict: Messages;
  locale: Locale;
  faqs: InvitationFaq[];
}

export function FaqSection({ dict, locale, faqs }: FaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section className="px-5 py-10 sm:py-14">
      <SectionHeading title={dict.faq.title} locale={locale} />
      <InfoCard className="mx-auto mt-8 max-w-2xl px-5 py-3 sm:px-8">
        <div className="divide-y divide-gold/20">
          {faqs.map((faq) => (
            <details key={faq.id} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 focus-visible:ring-offset-cream [&::-webkit-details-marker]:hidden">
                <LocalizedText
                  value={faq.question}
                  locale={locale}
                  className="text-start font-medium text-ink"
                />
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 text-base text-gold transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <LocalizedText
                as="p"
                value={faq.answer}
                locale={locale}
                className="pb-5 pr-10 text-sm leading-relaxed text-ink/75"
              />
            </details>
          ))}
        </div>
      </InfoCard>
    </section>
  );
}
