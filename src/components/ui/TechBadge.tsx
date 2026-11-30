import { cn } from "@/utils/cn";

interface TechBadgeProps {
  name: string;
  className?: string;
  accent?: string;
}

// Neutral chip; the accent is only a dot, so text contrast never depends on it.
export default function TechBadge({ name, className, accent }: TechBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
        "bg-white/80 border border-line text-ink-soft",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: accent || "var(--color-indigo)" }}
      />
      {name}
    </span>
  );
}
