import Image from "next/image";
import { cn } from "@/lib/cn";

interface StagePanelProps {
  children: React.ReactNode;
  image?: string | null;
  tone?: "light" | "dark";
  className?: string;
}

/**
 * A full-width scene with a soft photographic backdrop. Used sparingly between
 * the paper cards so the invitation has a sense of place without copying any
 * third-party template.
 */
export function StagePanel({
  children,
  image,
  tone = "light",
  className,
}: StagePanelProps) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden px-5 py-16 sm:py-24",
        tone === "dark" ? "text-cream" : "text-ink",
        className,
      )}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          className={cn(
            "object-cover",
            tone === "dark" ? "opacity-50" : "opacity-35",
          )}
        />
      ) : null}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          tone === "dark"
            ? "bg-gradient-to-b from-ink/75 via-ink/45 to-ink/80"
            : "bg-gradient-to-b from-cream/80 via-cream/60 to-blush/75",
        )}
      />
      <div className="relative mx-auto w-full max-w-2xl">{children}</div>
    </section>
  );
}
