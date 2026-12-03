import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const cardVariants = cva(
  "rounded-xl border transition-colors duration-200",
  {
    variants: {
      tone: {
        obsidian: "bg-[#101010] border-white/10 text-[#F5F4F0]",
        charcoal: "bg-[#191919] border-white/10 text-[#F5F4F0]",
        graphite: "bg-[#242424] border-white/12 text-[#F5F4F0]",
        ivory: "bg-[#F5F4F0] border-[#D5D3CD] text-[#171717]",
        offwhite: "bg-[#F0EFEA] border-[#D5D3CD] text-[#171717]",
        white: "bg-[#FFFFFF] border-[#E5E3DD] text-[#171717]",
      },
      interactive: {
        true: "hover:border-[#A99B83]/50",
        false: "",
      },
    },
    defaultVariants: {
      tone: "charcoal",
      interactive: false,
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export function Card({ className, tone, interactive, ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ tone, interactive, className }))}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pb-3", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("font-heading text-base font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm leading-relaxed opacity-75", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pt-2", className)} {...props} />;
}
