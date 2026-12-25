"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, RotateCcw, Share2, Sparkles, Star, X } from "lucide-react";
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

const BLUE_STARS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 23 + 3) % 95}%`,
  top: `${(i * 19 + 5) % 90}%`,
  size: i % 4 === 0 ? 4.5 : 2.5,
  delay: (i % 7) * 0.35,
  dur: 2.2 + (i % 4) * 0.7,
}));

export function MidnightWishReveal({
  gift,
  hasUnopenedGifts,
  onClose,
  onReplay,
  onOpenAnother,
  onShare,
}: RevealProps) {
  const [wishSealed, setWishSealed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.42 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 [perspective:1200px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Midnight wish card: ${gift.headline}`}
    >
      {/* Blue winter night atmosphere */}
      <button
        type="button"
        aria-label="Close midnight wish"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[radial-gradient(ellipse_at_50%_30%,rgba(59,130,246,0.34),rgba(7,20,52,0.92)_48%,rgba(3,7,18,0.97)_85%)] backdrop-blur-lg"
      />

      {/* Twinkling starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {BLUE_STARS.map((s, i) => (
          <motion.span
            key={i}
            style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.35, 0.8] }}
            transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute rounded-full bg-[#BFDBFE] shadow-[0_0_14px_3px_rgba(96,165,250,0.85)]"
          />
        ))}
        {wishSealed && (
          <motion.span
            initial={{ x: "-10vw", y: "18vh", opacity: 0, scaleX: 0.3 }}
            animate={{ x: "110vw", y: "36vh", opacity: [0, 1, 0], scaleX: 1.8 }}
            transition={{ duration: 1.05, ease: "easeOut" }}
            className="absolute h-[2px] w-36 rotate-[8deg] rounded-full bg-gradient-to-r from-transparent via-[#93C5FD] to-white shadow-[0_0_20px_4px_#60A5FA]"
          />
        )}
      </div>

      {/* Levitating Floating Wish Card */}
      <motion.div
        initial={{ opacity: 0, y: 90, rotateX: 26, scale: 0.88 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={{ opacity: 0, y: -70, rotateX: -18, scale: 0.9, filter: "blur(5px)" }}
        transition={{ duration: 0.78, ease: LUXE_EASE }}
        className="relative z-10 w-full max-w-md max-h-[90svh] overflow-y-auto rounded-[28px] border border-[#93C5FD]/55 bg-gradient-to-b from-[#0C214D]/90 via-[#071534]/95 to-[#040B1F]/97 p-7 shadow-[0_38px_100px_rgba(0,0,0,0.8),0_0_75px_rgba(59,130,246,0.28),inset_0_1px_0_rgba(224,242,254,0.3)] backdrop-blur-2xl sm:p-9"
      >
        {/* Subtle constellation lines */}
        <svg aria-hidden="true" viewBox="0 0 360 120" className="pointer-events-none absolute top-0 left-0 right-0 w-full opacity-35">
          <path d="M24 38 L78 24 L132 56 L190 18 L260 48 L336 28" fill="none" stroke="#93C5FD" strokeWidth="0.9" strokeDasharray="3 4" />
          <circle cx="78" cy="24" r="2.2" fill="#E0F2FE" />
          <circle cx="190" cy="18" r="2.6" fill="#E0F2FE" />
          <circle cx="260" cy="48" r="2" fill="#93C5FD" />
        </svg>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#93C5FD]/35 bg-[#1D4ED8]/20 text-[#DBEAFE] transition-colors hover:bg-[#3B82F6]/30"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative z-10 flex flex-col items-center text-center pt-3">
          {/* Interactive wish star */}
          <button
            type="button"
            onClick={() => setWishSealed(true)}
            aria-label="Tap to seal your Christmas wish"
            className="group relative mb-5 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-[#93C5FD]/60 bg-[#1D4ED8]/25 text-[#BFDBFE] shadow-[0_0_40px_rgba(96,165,250,0.45)] transition-transform hover:scale-110"
          >
            <Star
              className={`h-7 w-7 transition-all duration-500 ${
                wishSealed ? "fill-[#E0F2FE] text-white scale-110" : "text-[#93C5FD]"
              }`}
              aria-hidden="true"
            />
          </button>

          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#93C5FD]">
            {wishSealed ? "Wish Sealed Under The Stars" : `Gift ${gift.number} · Celestial Wish Card`}
          </p>

          <h2 className="mt-3 font-serif text-3xl font-medium tracking-[0.04em] text-[#EFF6FF] sm:text-4xl">
            {gift.headline}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#DBEAFE] sm:text-[15px]">
            {gift.message}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#93C5FD]/90 sm:text-sm">
            {gift.secondaryParagraph}
          </p>

          <button
            type="button"
            onClick={() => setWishSealed((prev) => !prev)}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#60A5FA]/45 bg-[#2563EB]/22 px-4 py-1.5 text-xs font-medium text-[#E0F2FE] transition-colors hover:bg-[#3B82F6]/32"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            {wishSealed ? "Send another shooting star" : "Tap to seal a silent wish"}
          </button>

          <p className="mt-5 font-script text-2xl text-[#BFDBFE]">{gift.signature}</p>

          <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#60A5FA] to-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(37,99,235,0.4)] transition-all hover:brightness-110"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "View Collection"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#93C5FD]/40 bg-white/5 px-4 py-2.5 text-xs font-medium text-[#DBEAFE] transition-colors hover:bg-white/12"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#93C5FD]/30 px-4 py-2.5 text-xs font-medium text-[#BFDBFE] transition-colors hover:bg-white/10"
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
