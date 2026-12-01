import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Ornament } from "./Ornament";

interface SectionHeadingProps {
  title: string;
  locale: Locale;
  className?: string;
}

export function SectionHeading({ title, locale, className }: SectionHeadingProps) {
  const isUr = locale === "ur";

  return (
    <header className={cn("text-center", className)}>
      <h2
        dir={isUr ? "rtl" : undefined}
        lang={isUr ? "ur" : undefined}
        className={cn(
          "text-balance font-display text-3xl text-deep-rose sm:text-4xl",
          isUr && "text-urdu",
        )}
      >
        {title}
      </h2>
      <Ornament className="mt-3" />
    </header>
  );
}
