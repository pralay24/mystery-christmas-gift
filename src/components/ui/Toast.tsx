"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, AlertCircle, Sparkles } from "lucide-react";

export interface ToastMessage {
  id: number;
  message: string;
  tone?: "success" | "info" | "error";
}

export function Toast({ toast }: { toast: ToastMessage | null }) {
  return (
    <div
      className="pointer-events-none fixed bottom-5 left-1/2 z-[70] w-full max-w-md -translate-x-1/2 px-4"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-start gap-3 rounded-2xl border border-[#F5C76B]/55 bg-[#080E1E]/96 px-4 py-3 text-sm leading-snug text-[#F8FAFC] shadow-[0_18px_45px_rgba(0,0,0,0.72),0_0_24px_rgba(245,199,107,0.16)] backdrop-blur-xl sm:items-center sm:px-5"
          >
            {toast.tone === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA5A5] sm:mt-0" aria-hidden="true" />
            ) : toast.tone === "success" ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C76B] sm:mt-0" aria-hidden="true" />
            ) : (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C76B] sm:mt-0" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1 break-words text-left">
              {toast.message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
