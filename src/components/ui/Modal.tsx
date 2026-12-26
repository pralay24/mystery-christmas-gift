"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { modalBackdropVariant, modalCardVariant } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  ariaLabel,
  children,
  className,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.button
            type="button"
            aria-label="Close modal backdrop"
            variants={modalBackdropVariant}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="absolute inset-0 cursor-pointer bg-[#050E0A]/78 backdrop-blur-md"
          />

          <motion.div
            variants={modalCardVariant}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "relative z-10 w-full max-w-xl max-h-[90svh] overflow-y-auto rounded-[28px] border border-[#F5C76B]/35 bg-gradient-to-b from-[#0E1528]/94 via-[#090E1D]/96 to-[#070B16]/98 shadow-[0_32px_96px_rgba(0,0,0,0.72),0_0_60px_rgba(245,199,107,0.12),inset_0_1px_0_rgba(255,245,214,0.2)] backdrop-blur-2xl",
              className
            )}
          >
            {/* Delicate inner golden frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[10px] rounded-[20px] border border-[#F5C76B]/14"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close surprise reveal"
              className="absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#D7DFEC] transition-all hover:border-[#F5C76B]/60 hover:bg-white/[0.12] hover:text-[#F5C76B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
