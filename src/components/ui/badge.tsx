import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "font-ui inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight transition-colors",
  {
    variants: {
      variant: {
        dark: "border-white/15 bg-[#242424] text-[#F5F4F0]",
        darkMuted: "border-white/10 bg-[#191919] text-[#B8B6B0]",
        light: "border-[#D5D3CD] bg-[#E5E3DD]/70 text-[#171717]",
        lightOutline: "border-[#D5D3CD] bg-transparent text-[#62615D]",
        bronze: "border-[#A99B83]/45 bg-[#A99B83]/12 text-[#A99B83]",
        bronzeLight: "border-[#A99B83]/50 bg-[#A99B83]/15 text-[#5D523E]",
        sage: "border-[#87958B]/45 bg-[#87958B]/12 text-[#87958B]",
        sageLight: "border-[#87958B]/50 bg-[#87958B]/15 text-[#414E45]",
      },
    },
    defaultVariants: {
      variant: "dark",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
