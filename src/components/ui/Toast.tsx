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
      className="pointer-events-none fixed bottom-6 left-1/2 z-[70] w-full max-w-sm -translate-x-1/2 px-4"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 rounded-full border border-[#F5C76B]/40 bg-[#0B1222]/92 px-5 py-3 text-sm text-[#F8FAFC] shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_24px_rgba(245,199,107,0.14)] backdrop-blur-xl"
          >
            {toast.tone === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F87171]" aria-hidden="true" />
            ) : toast.tone === "success" ? (
              <Check className="h-4 w-4 shrink-0 text-[#F5C76B]" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0 text-[#F5C76B]" aria-hidden="true" />
            )}
            <span className="truncate">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
