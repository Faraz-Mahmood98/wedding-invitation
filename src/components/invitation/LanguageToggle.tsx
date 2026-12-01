"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { locales, localeLabel, type Locale } from "@/lib/i18n";

interface LanguageToggleProps {
  locale: Locale;
  label: string;
}

/**
 * Fixed language switcher. Builds targets from the live browser URL so it
 * works identically on `{slug}.domain/{guest}` and `/w/{slug}/{guest}`.
 */
export function LanguageToggle({ locale, label }: LanguageToggleProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hrefFor = (value: Locale) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("lang", value);
    return `${pathname}?${params.toString()}`;
  };

  return (
    <nav
      aria-label={label}
      className="fixed z-40 flex items-center gap-1 rounded-full border border-blush bg-cream/90 p-1 shadow-sm backdrop-blur"
      style={{
        bottom: "calc(1rem + env(safe-area-inset-bottom))",
        right: "calc(1rem + env(safe-area-inset-right))",
      }}
    >
      {locales.map((value) => {
        const active = value === locale;
        return (
          <Link
            key={value}
            href={hrefFor(value)}
            hrefLang={value}
            aria-current={active ? "true" : undefined}
            className={`inline-flex min-h-10 items-center justify-center rounded-full px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-1 ${
              active
                ? "bg-deep-rose text-cream"
                : "text-deep-rose hover:bg-blush/70"
            }`}
          >
            {localeLabel[value]}
          </Link>
        );
      })}
    </nav>
  );
}
