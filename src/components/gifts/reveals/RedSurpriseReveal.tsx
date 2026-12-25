"use client";

import { motion } from "framer-motion";
import { Gift, Heart, RotateCcw, Share2, Snowflake, X } from "lucide-react";
import type { GiftData } from "@/types";

interface RevealProps {
  gift: GiftData;
  hasUnopenedGifts: boolean;
  onClose: () => void;
  onReplay: () => void;
  onOpenAnother: () => void;
  onShare: (gift: GiftData) => void;
}

const CONFETTI_PIECES = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 19 + 4) % 94}%`,
  bg: i % 3 === 0 ? "#E62B3C" : i % 3 === 1 ? "#FFFFFF" : "#FF98A6",
  delay: (i % 6) * 0.28,
  dur: 3.1 + (i % 4) * 0.65,
  rot: (i * 41) % 360,
}));

const FLOAT_HEARTS = Array.from({ length: 8 }, (_, i) => ({
  left: `${8 + i * 11.5}%`,
  delay: i * 0.38,
  dur: 4.0 + (i % 3) * 0.7,
}));

export function RedSurpriseReveal({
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
      exit={{ opacity: 0, transition: { duration: 0.26 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Red surprise reveal: ${gift.headline}`}
    >
      <button
        type="button"
        aria-label="Close red surprise"
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-pointer bg-[radial-gradient(circle_at_50%_45%,rgba(200,25,52,0.34),rgba(52,8,16,0.95)_48%,rgba(14,3,6,0.98)_84%)] backdrop-blur-lg"
      />

      {/* Confetti, hearts & snow strictly behind card (z-0) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {CONFETTI_PIECES.map((c, i) => (
          <motion.span
            key={i}
            style={{ left: c.left, backgroundColor: c.bg, rotate: c.rot }}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: "106vh", rotate: c.rot + 240, opacity: [0, 0.9, 0.85, 0] }}
            transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: "linear" }}
            className="absolute -top-4 h-3 w-1.5 rounded-[2px]"
          />
        ))}
        {FLOAT_HEARTS.map((h, i) => (
          <motion.span
            key={`heart-${i}`}
            style={{ left: h.left }}
            initial={{ bottom: "-8%", opacity: 0 }}
            animate={{ bottom: "98%", opacity: [0, 0.78, 0], x: [0, i % 2 === 0 ? 16 : -16, 0] }}
            transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute text-[#FF8599]"
          >
            {i % 2 === 0 ? (
              <Heart className="h-5 w-5 fill-current" />
            ) : (
              <Snowflake className="h-4 w-4 text-white/85" />
            )}
          </motion.span>
        ))}
      </div>

      {/* Crimson Velvet Celebration Card (z-10, opaque readable surface) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.22 } }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto rounded-[28px] border-2 border-[#FFD6DE]/60 bg-gradient-to-b from-[#630E1B] via-[#450912] to-[#2B050B] shadow-[0_32px_90px_rgba(0,0,0,0.8),0_0_70px_rgba(225,29,72,0.28)]"
      >
        <div className="relative border-b border-white/20 bg-gradient-to-r from-[#881322] via-[#A6172B] to-[#881322] px-12 py-5 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-[#5E0C18] text-white transition-colors hover:bg-[#7A1020] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#A6172B] shadow-lg">
            <Heart className="h-6 w-6 fill-current" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
            Gift {gift.number} · {gift.surpriseType}
          </p>
        </div>

        <div className="px-6 py-7 text-center sm:px-9 sm:py-8">
          <h2 className="font-serif text-[clamp(1.85rem,4.6vw,2.6rem)] font-semibold leading-tight tracking-tight text-white">
            {gift.headline}
          </h2>

          <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-[#FFF1F3]">
            {gift.message}
          </p>

          <div className="mt-5 rounded-2xl border border-[#FFC9D2]/35 bg-white/[0.09] px-5 py-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FFD0D9]">
              {gift.keepsakeBadge}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white">
              {gift.secondaryParagraph}
            </p>
            <p className="mt-2 text-xs text-[#FFE3E8]">{gift.keepsakeDetail}</p>
          </div>

          <blockquote className="mt-5 font-serif text-sm italic leading-relaxed text-[#FFE3E8]">
            &ldquo;{gift.quote}&rdquo;
          </blockquote>

          <p className="mt-3 font-script text-[clamp(1.6rem,4vw,2rem)] leading-snug text-[#FFD6DE]">
            {gift.signature}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#881322] shadow-lg transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "Back To Gifts"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-white/40 bg-white/12 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#FFD0D9]/45 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-[#FFF1F3] transition-colors hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
