import { cn } from "@/lib/cn";

interface InfoCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared surface for the invitation's information cards. The palette comes
 * from the active wedding theme, so every couple gets the same structure with
 * their own colours. Callers choose their own padding.
 */
export function InfoCard({ children, className }: InfoCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[26px] border border-gold/40 bg-gradient-to-b from-white/95 to-cream/85 shadow-[0_28px_70px_-38px_rgba(74,44,47,0.65)] backdrop-blur-sm",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <div className="relative">{children}</div>
    </div>
  );
}
