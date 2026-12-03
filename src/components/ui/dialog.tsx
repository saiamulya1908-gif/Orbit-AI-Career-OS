"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  surface?: "dark" | "light";
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  maxWidthClass = "max-w-2xl",
  surface = "dark",
}: DialogProps) {
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="orbit-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative z-10 w-full max-h-[88vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl",
              maxWidthClass,
              surface === "dark"
                ? "border-white/12 bg-[#191919] text-[#F5F4F0]"
                : "border-[#D5D3CD] bg-[#F5F4F0] text-[#171717]"
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-current/10 pb-4">
              <div>
                <h2
                  id="orbit-dialog-title"
                  className="font-heading text-lg font-semibold"
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm opacity-75">{description}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => onOpenChange(false)}
                className="rounded-lg p-1.5 opacity-70 transition-opacity hover:bg-current/10 hover:opacity-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="pt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
