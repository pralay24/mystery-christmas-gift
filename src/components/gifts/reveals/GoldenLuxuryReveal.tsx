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

const GOLD_ORBS = Array.from({ length: 18 }, (_, i) => ({
  left: `${5 + ((i * 29) % 90)}%`,
  top: `${8 + ((i * 23) % 84)}%`,
  size: i % 3 === 0 ? 7 : 3.5,
  delay: (i % 6) * 0.4,
  dur: 4.0 + (i % 4) * 0.7,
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
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Luxury golden greeting: ${gift.headline}`}
    >
      {/* Warm golden atmosphere backdrop */}
      <button
        type="button"
        aria-label="Close luxury greeting"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[radial-gradient(circle_at_50%_40%,rgba(245,199,107,0.28),rgba(46,30,7,0.9)_45%,rgba(12,8,3,0.96)_85%)] backdrop-blur-lg"
      />

      {/* Rising golden bokeh orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {GOLD_ORBS.map((o, i) => (
          <motion.span
            key={i}
            style={{ left: o.left, top: o.top, width: o.size, height: o.size }}
            animate={{ y: [0, -34, 0], opacity: [0.15, 0.85, 0.15] }}
            transition={{ duration: o.dur, delay: o.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute rounded-full bg-[#FFE39A] shadow-[0_0_16px_4px_rgba(255,212,112,0.55)]"
          />
        ))}
      </div>

      {/* Haute-Couture Vertical Foil Greeting Card */}
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -22, scale: 0.97, filter: "blur(6px)" }}
        transition={{ duration: 0.82, ease: LUXE_EASE }}
        className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto rounded-[10px] border border-[#F5C76B]/70 bg-gradient-to-b from-[#2A1D0B]/96 via-[#1B1307]/98 to-[#120C04]/99 p-7 shadow-[0_40px_110px_rgba(0,0,0,0.8),0_0_90px_rgba(245,199,107,0.22)] sm:p-11"
      >
        {/* Double etched gold filigree inner border */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 rounded-[6px] border border-[#F5C76B]/35" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-[3px] border border-dashed border-[#F5C76B]/20" />

        {/* Metallic corner ornaments */}
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute top-4 left-4 h-7 w-7 text-[#F5C76B]">
          <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="9" r="2.2" fill="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute top-4 right-4 h-7 w-7 rotate-90 text-[#F5C76B]">
          <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="9" r="2.2" fill="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 -rotate-90 text-[#F5C76B]">
          <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="9" r="2.2" fill="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 rotate-180 text-[#F5C76B]">
          <path d="M2 38 V10 Q2 2 10 2 H38" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9" cy="9" r="2.2" fill="currentColor" />
        </svg>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/40 bg-[#F5C76B]/10 text-[#FFE9B3] transition-colors hover:bg-[#F5C76B]/22"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative z-10 flex flex-col items-center text-center pt-2">
          {/* Embossed gold wax-seal crest */}
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFE3A1] bg-gradient-to-br from-[#FFE8B0] via-[#D8A64A] to-[#8C5E1A] text-[#281A06] shadow-[0_0_36px_rgba(245,199,107,0.45)]">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#F5C76B]">
            Maison de Noël · Gift {gift.number}
          </p>

          <h2 className="mt-4 bg-gradient-to-b from-[#FFF6DC] via-[#F5C76B] to-[#C8943A] bg-clip-text font-serif text-3xl font-medium italic leading-tight text-transparent sm:text-4xl">
            {gift.headline}
          </h2>

          <div aria-hidden="true" className="my-5 flex items-center gap-3 w-full max-w-[200px]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#F5C76B]/80" />
            <span className="h-2 w-2 rotate-45 bg-[#F5C76B]" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#F5C76B]/80" />
          </div>

          <p className="text-sm leading-[1.8] text-[#F5E7C6] sm:text-[15px]">
            {gift.message}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#D8BF89] sm:text-sm">
            {gift.secondaryParagraph}
          </p>

          <blockquote className="mt-6 border-y border-[#F5C76B]/22 py-3.5 font-serif text-sm italic text-[#FFE7AE]">
            &ldquo;{gift.quote}&rdquo;
          </blockquote>

          <p className="mt-4 font-script text-3xl text-[#F5C76B]">{gift.signature}</p>

          <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gradient-to-b from-[#FFE6A6] to-[#C99539] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1305] shadow-[0_10px_28px_rgba(245,199,107,0.3)] transition-all hover:brightness-110"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "View Collection"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#F5C76B]/45 bg-[#F5C76B]/10 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#FFE8B0] transition-colors hover:bg-[#F5C76B]/20"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#F5C76B]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#E6CFA0] transition-colors hover:border-[#F5C76B]/60"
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
