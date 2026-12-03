import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  surface?: "dark" | "light";
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, surface = "dark", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "font-ui flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99B83] disabled:cursor-not-allowed disabled:opacity-50",
          surface === "dark"
            ? "border-white/15 bg-[#191919] text-[#F5F4F0] placeholder:text-[#85837E]"
            : "border-[#D5D3CD] bg-[#FFFFFF] text-[#171717] placeholder:text-[#888780]",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  surface?: "dark" | "light";
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, surface = "dark", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "font-ui flex min-h-[88px] w-full rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99B83] disabled:cursor-not-allowed disabled:opacity-50",
          surface === "dark"
            ? "border-white/15 bg-[#191919] text-[#F5F4F0] placeholder:text-[#85837E]"
            : "border-[#D5D3CD] bg-[#FFFFFF] text-[#171717] placeholder:text-[#888780]",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  surface?: "dark" | "light";
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, surface = "dark", children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          "font-ui flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A99B83] disabled:cursor-not-allowed disabled:opacity-50",
          surface === "dark"
            ? "border-white/15 bg-[#191919] text-[#F5F4F0]"
            : "border-[#D5D3CD] bg-[#FFFFFF] text-[#171717]",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";
