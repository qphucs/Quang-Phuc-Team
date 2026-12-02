import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  cyan: "bg-linear-to-br from-accent-cyan to-brand text-night",
  violet: "bg-linear-to-br from-accent-violet to-accent-pink text-white",
  pink: "bg-linear-to-br from-accent-pink to-accent-violet text-white",
  ink: "bg-linear-to-br from-night to-night-soft text-white",
} as const;

const SIZES = {
  sm: "size-9 rounded-xs [&_svg]:size-4",
  md: "size-12 rounded-md [&_svg]:size-6",
  lg: "size-14 rounded-lg [&_svg]:size-7",
} as const;

/** 🔒 v2 area icon tile: soft gradient, night/white icon, subtle ring. Decorative only — always pair with a label. */
export function IconTile({
  icon: Icon,
  tone = "cyan",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center shadow-soft ring-1 ring-white/40",
        TONES[tone],
        SIZES[size],
        className,
      )}
      aria-hidden
    >
      <Icon strokeWidth={1.75} />
    </span>
  );
}
