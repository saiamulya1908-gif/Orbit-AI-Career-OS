"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  surface?: "dark" | "light";
  accent?: "ivory" | "bronze" | "sage" | "obsidian";
  className?: string;
  label?: string;
}

export function Progress({
  value,
  surface = "dark",
  accent = "bronze",
  className,
  label,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColor =
    accent === "ivory"
      ? "bg-[#F5F4F0]"
      : accent === "obsidian"
      ? "bg-[#171717]"
      : accent === "sage"
      ? "bg-[#87958B]"
      : "bg-[#A99B83]";

  return (
    <div
      role="progressbar"
      aria-label={label ?? "Progress"}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full",
        surface === "dark" ? "bg-[#2B2B2B]" : "bg-[#E5E3DD]",
        className
      )}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn("h-full rounded-full", barColor)}
      />
    </div>
  );
}
