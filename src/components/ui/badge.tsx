import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** 🔒 v2 variants: neutral · brand · success · warning · danger · violet · pink. Tint + ring. */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold whitespace-nowrap ring-1 ring-inset [&_svg]:size-4",
  {
    variants: {
      variant: {
        neutral: "bg-surface/80 text-body ring-line",
        brand: "bg-brand-tint text-brand-ink ring-brand/20",
        success: "bg-success-tint text-success-ink ring-success/20",
        warning: "bg-warning-tint text-warning-ink ring-warning/25",
        danger: "bg-danger-tint text-danger-ink ring-danger/20",
        violet: "bg-violet-tint text-ink ring-accent-violet/25",
        pink: "bg-pink-tint text-ink ring-accent-pink/25",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export function Badge({ className, variant, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
