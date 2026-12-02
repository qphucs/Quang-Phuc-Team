import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** 🔒 Card v2: theme-aware card surface, hairline glass border, radius 24, soft shadow. Use `glass` for floating layers. */
export function Card({
  className,
  interactive = false,
  glass = false,
  ...props
}: ComponentProps<"div"> & { interactive?: boolean; glass?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 shadow-card transition-all duration-200",
        glass ? "border-glass-line glass" : "border-glass-line bg-card backdrop-blur-sm",
        interactive &&
          "cursor-pointer hover:-translate-y-0.5 hover:shadow-float active:translate-y-0 active:scale-[0.99] active:bg-card-hover",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("text-h3 font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-body", className)} {...props} />;
}
