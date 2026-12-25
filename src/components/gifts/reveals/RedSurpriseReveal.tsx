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

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 17 + 4) % 94}%`,
  bg: i % 3 === 0 ? "#E62B3C" : i % 3 === 1 ? "#FFFFFF" : "#FF98A6",
  delay: (i % 6) * 0.28,
  dur: 2.8 + (i % 4) * 0.65,
  rot: (i * 41) % 360,
}));

const FLOAT_HEARTS = Array.from({ length: 8 }, (_, i) => ({
  left: `${8 + i * 11.5}%`,
  delay: i * 0.38,
  dur: 3.8 + (i % 3) * 0.7,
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
      exit={{ opacity: 0, transition: { duration: 0.28 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Red surprise reveal: ${gift.headline}`}
    >
      {/* Warm Christmas red festive atmosphere */}
      <button
        type="button"
        aria-label="Close red surprise"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[radial-gradient(circle_at_50%_45%,rgba(225,29,72,0.34),rgba(56,9,18,0.92)_48%,rgba(16,4,7,0.96)_84%)] backdrop-blur-lg"
      />

      {/* Falling red & white confetti ribbons */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI_PIECES.map((c, i) => (
          <motion.span
            key={i}
            style={{ left: c.left, backgroundColor: c.bg, rotate: c.rot }}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: "106vh", rotate: c.rot + 240, opacity: [0, 1, 0.9, 0] }}
            transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: "linear" }}
            className="absolute -top-4 h-3 w-1.5 rounded-[2px]"
          />
        ))}
        {FLOAT_HEARTS.map((h, i) => (
          <motion.span
            key={`heart-${i}`}
            style={{ left: h.left }}
            initial={{ bottom: "-8%", opacity: 0 }}
            animate={{ bottom: "98%", opacity: [0, 0.85, 0], x: [0, i % 2 === 0 ? 18 : -18, 0] }}
            transition={{ duration: h.dur, delay: h.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute text-[#FF6B81] drop-shadow-[0_0_10px_rgba(255,77,109,0.75)]"
          >
            {i % 2 === 0 ? (
              <Heart className="h-5 w-5 fill-current" />
            ) : (
              <Snowflake className="h-4 w-4 text-white/85" />
            )}
          </motion.span>
        ))}
      </div>

      {/* Playful Crimson Velvet Celebration Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72, rotate: -3 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.76, rotate: 3, transition: { duration: 0.25 } }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto rounded-[32px] border-2 border-[#FFD0D8]/55 bg-gradient-to-b from-[#6F101E]/96 via-[#4B0A14]/98 to-[#2D050B]/99 shadow-[0_32px_90px_rgba(0,0,0,0.7),0_0_70px_rgba(225,29,72,0.3)]"
      >
        {/* Festive cream-and-crimson ribbon banner header */}
        <div className="relative bg-gradient-to-r from-[#B91C2E] via-[#E11D48] to-[#B91C2E] px-6 py-5 text-center border-b border-white/20">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/18 text-white transition-colors hover:bg-white/30"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#E11D48] shadow-lg"
          >
            <Heart className="h-6 w-6 fill-current" aria-hidden="true" />
          </motion.div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/95">
            Gift {gift.number} · {gift.surpriseType}
          </p>
        </div>

        <div className="px-6 py-7 text-center sm:px-9 sm:py-8">
          <h2 className="font-serif text-4xl font-semibold tracking-tight text-[#FFF4F6] sm:text-[42px]">
            {gift.headline}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#FFE3E8] sm:text-[15px]">
            {gift.message}
          </p>

          {/* Cheerful kindness challenge pill */}
          <div className="mt-5 rounded-2xl border border-[#FFC2CC]/30 bg-white/[0.08] px-5 py-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFB3C1]">
              {gift.keepsakeBadge}
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              {gift.secondaryParagraph}
            </p>
          </div>

          <p className="mt-5 font-script text-3xl text-[#FFD0D8]">{gift.signature}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#9F1239] shadow-lg transition-transform hover:scale-105"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "Back To Gifts"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#FFC2CC]/35 px-4 py-2.5 text-xs font-medium text-[#FFE4E8] transition-colors hover:bg-white/10"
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
