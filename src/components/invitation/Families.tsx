import Image from "next/image";
import type { Locale, Messages } from "@/lib/i18n";
import type { InvitationFamily } from "@/lib/invitation";
import { cn } from "@/lib/cn";
import { LocalizedText } from "./LocalizedText";
import { FigurePlaceholder } from "./FigurePlaceholder";
import { InfoCard } from "./InfoCard";

interface FamiliesProps {
  dict: Messages;
  locale: Locale;
  families: InvitationFamily[];
}

const SIDE_LABEL: Record<InvitationFamily["side"], keyof Messages["families"]> = {
  groom: "groomSide",
  bride: "brideSide",
};

export function Families({ dict, locale, families }: FamiliesProps) {
  if (families.length === 0) return null;
  const isUr = locale === "ur";

  return (
    <section className="px-5 py-10 sm:py-14">
      <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
        {families.map((family) => (
          <InfoCard key={family.id} className="px-5 py-7 text-center sm:px-7">
            <p
              dir={isUr ? "rtl" : undefined}
              lang={isUr ? "ur" : undefined}
              className={cn(
                "text-[0.65rem] uppercase tracking-[0.3em] text-gold-ink",
                isUr && "text-urdu",
              )}
            >
              {dict.families[SIDE_LABEL[family.side]]}
            </p>

            <span aria-hidden="true" className="mx-auto mt-3 block h-px w-10 bg-gold/50" />

            <div className="mx-auto mt-5 flex h-28 w-28 items-center justify-center rounded-full bg-blush/50">
              {family.figureImage ? (
                <Image
                  src={family.figureImage}
                  alt=""
                  width={96}
                  height={96}
                  className="h-24 w-auto object-contain"
                />
              ) : (
                <FigurePlaceholder className="h-24 w-auto text-rose" />
              )}
            </div>

            <LocalizedText
              as="p"
              value={family.headName}
              locale={locale}
              className="mt-5 text-balance font-display text-xl text-deep-rose"
            />

            <ul className="mx-auto mt-4 flex max-w-[16rem] flex-col gap-2">
              {family.memberNames.map((member, index) => (
                <li
                  key={index}
                  className="rounded-xl border border-gold/20 bg-cream/70 px-3 py-2 text-sm text-ink/75"
                >
                  <LocalizedText value={member} locale={locale} />
                </li>
              ))}
            </ul>
          </InfoCard>
        ))}
      </div>
    </section>
  );
}
