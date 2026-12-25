"use client";

import { motion } from "framer-motion";
import { Award, Gift, RotateCcw, Share2, X } from "lucide-react";
import type { GiftData } from "@/types";
import { LUXE_EASE } from "@/lib/animations";

interface RevealProps {
  gift: GiftData;
  hasUnopenedGifts: boolean;
  onClose: () => void;
  onReplay: () => void;
  onOpenAnother: () => void;
  onShare: (gift: GiftData) => void;
}

const GOLD_ORBS = Array.from({ length: 16 }, (_, i) => ({
  left: `${5 + ((i * 29) % 90)}%`,
  top: `${8 + ((i * 23) % 84)}%`,
  size: i % 3 === 0 ? 6 : 3.5,
  delay: (i % 6) * 0.4,
  dur: 4.2 + (i % 4) * 0.7,
}));

export function GoldenLuxuryReveal({
  gift,
  hasUnopenedGifts,
  onClose,
  onReplay,
  onOpenAnother,
  onShare,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.32 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Luxury golden greeting: ${gift.headline}`}
    >
      <button
        type="button"
        aria-label="Close luxury greeting"
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-pointer bg-[radial-gradient(circle_at_50%_40%,rgba(245,199,107,0.28),rgba(42,27,6,0.94)_45%,rgba(10,7,2,0.98)_85%)] backdrop-blur-lg"
      />

      {/* Particles strictly behind the card (z-0) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {GOLD_ORBS.map((o, i) => (
          <motion.span
            key={i}
            style={{ left: o.left, top: o.top, width: o.size, height: o.size }}
            animate={{ y: [0, -28, 0], opacity: [0.18, 0.75, 0.18] }}
            transition={{ duration: o.dur, delay: o.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute rounded-full bg-[#FFE39A] shadow-[0_0_16px_4px_rgba(255,212,112,0.45)]"
          />
        ))}
      </div>

      {/* Opaque Foil Greeting Card (z-10) */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.97 }}
        transition={{ duration: 0.55, ease: LUXE_EASE }}
        className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto rounded-[12px] border border-[#F5C76B]/75 bg-gradient-to-b from-[#2A1D0B] via-[#1C1408] to-[#120C04] px-7 pt-12 pb-8 shadow-[0_40px_110px_rgba(0,0,0,0.85),0_0_80px_rgba(245,199,107,0.2)] sm:px-11 sm:pt-12 sm:pb-10"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 rounded-[7px] border border-[#F5C76B]/30" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[4px] border border-dashed border-[#F5C76B]/18" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/55 bg-[#2A1D0B] text-[#FFF0C2] transition-colors hover:bg-[#3F2B11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FFE3A1] bg-gradient-to-br from-[#FFE8B0] via-[#D8A64A] to-[#8C5E1A] text-[#1D1204] shadow-[0_0_32px_rgba(245,199,107,0.4)] sm:h-16 sm:w-16">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FFE5A0]">
            Maison de Noël · Gift {gift.number}
          </p>

          <h2 className="mt-3 font-serif text-[clamp(1.7rem,4.5vw,2.4rem)] font-medium italic leading-tight text-[#FFF3CE]">
            {gift.headline}
          </h2>

          <div aria-hidden="true" className="my-5 flex w-full max-w-[200px] items-center gap-3">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#F5C76B]/80" />
            <span className="h-2 w-2 rotate-45 bg-[#F5C76B]" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#F5C76B]/80" />
          </div>

          <p className="max-w-prose text-[15px] leading-[1.78] text-[#FAF0D7]">
            {gift.message}
          </p>
          <p className="mt-3.5 max-w-prose text-sm leading-relaxed text-[#EBDCBC]">
            {gift.secondaryParagraph}
          </p>

          <div className="mt-5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#F5C76B]/[0.08] px-4 py-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFE5A0]">
              {gift.keepsakeBadge}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#F5E7C6]">
              {gift.keepsakeDetail}
            </p>
          </div>

          <blockquote className="mt-5 border-y border-[#F5C76B]/28 py-3 font-serif text-sm italic leading-relaxed text-[#FFEAB8]">
            &ldquo;{gift.quote}&rdquo;
          </blockquote>

          <p className="mt-4 font-script text-[clamp(1.65rem,4vw,2rem)] leading-snug text-[#FFE29A]">
            {gift.signature}
          </p>

          <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md bg-gradient-to-b from-[#FFE6A6] to-[#C99539] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#170E03] shadow-[0_10px_28px_rgba(245,199,107,0.28)] transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE6A6]"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "View Collection"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F5C76B]/55 bg-[#2A1D0B] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#FFF0C2] transition-colors hover:bg-[#3A280F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#F5C76B]/40 bg-white/[0.04] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#F5E7C6] transition-colors hover:border-[#F5C76B]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
