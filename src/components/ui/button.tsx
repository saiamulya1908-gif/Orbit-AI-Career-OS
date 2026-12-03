"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "font-ui inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99B83] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#F5F4F0] text-[#171717] hover:bg-[#FFFFFF] border border-[#F5F4F0]",
        dark:
          "bg-[#101010] text-[#F5F4F0] hover:bg-[#242424] border border-[#101010]",
        secondary:
          "bg-[#242424] text-[#F5F4F0] hover:bg-[#2B2B2B] border border-white/10",
        outline:
          "bg-transparent text-[#F5F4F0] border border-white/15 hover:bg-white/5 hover:border-white/25",
        outlineLight:
          "bg-transparent text-[#171717] border border-[#D5D3CD] hover:bg-[#E5E3DD]/60",
        ghost:
          "bg-transparent text-[#B8B6B0] hover:text-[#F5F4F0] hover:bg-white/5",
        ghostLight:
          "bg-transparent text-[#62615D] hover:text-[#171717] hover:bg-[#E5E3DD]/60",
        bronze:
          "bg-[#A99B83]/15 text-[#F5F4F0] border border-[#A99B83]/40 hover:bg-[#A99B83]/25",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
