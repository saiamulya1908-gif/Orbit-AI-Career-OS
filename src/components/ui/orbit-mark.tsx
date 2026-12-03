import * as React from "react";
import { cn } from "@/lib/utils";

export function OrbitMark({
  className = "h-6 w-6",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const stroke = tone === "light" ? "#F5F4F0" : "#171717";
  const accent = "#A99B83";
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn(className)}
      aria-hidden="true"
    >
      <circle
        cx="16"
        cy="16"
        r="12"
        stroke={stroke}
        strokeWidth="1.25"
        strokeOpacity="0.35"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="13.5"
        ry="5.5"
        transform="rotate(-28 16 16)"
        stroke={stroke}
        strokeWidth="1.35"
      />
      <circle cx="16" cy="16" r="2.75" fill={stroke} />
      <circle cx="24.5" cy="11.2" r="2" fill={accent} />
    </svg>
  );
}
