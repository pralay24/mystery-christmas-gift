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

const BLUE_STARS = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 23 + 3) % 95}%`,
  top: `${(i * 19 + 5) % 90}%`,
  size: i % 4 === 0 ? 4 : 2.5,
  delay: (i % 7) * 0.35,
  dur: 2.4 + (i % 4) * 0.7,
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
      exit={{ opacity: 0, transition: { duration: 0.34 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 [perspective:1200px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Midnight wish card: ${gift.headline}`}
    >
      <button
        type="button"
        aria-label="Close midnight wish"
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-pointer bg-[radial-gradient(ellipse_at_50%_30%,rgba(59,130,246,0.34),rgba(7,20,52,0.95)_48%,rgba(3,7,18,0.98)_85%)] backdrop-blur-lg"
      />

      {/* Twinkling starfield strictly behind card (z-0) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {BLUE_STARS.map((s, i) => (
          <motion.span
            key={i}
            style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
            animate={{ opacity: [0.22, 0.9, 0.22], scale: [0.85, 1.3, 0.85] }}
            transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
            className="absolute rounded-full bg-[#BFDBFE] shadow-[0_0_14px_3px_rgba(96,165,250,0.75)]"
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

      {/* Levitating Floating Wish Card (z-10, crisp opaque dark-sapphire surface) */}
      <motion.div
        initial={{ opacity: 0, y: 48, rotateX: 14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={{ opacity: 0, y: -32, scale: 0.95 }}
        transition={{ duration: 0.62, ease: LUXE_EASE }}
        className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto rounded-[28px] border border-[#93C5FD]/60 bg-gradient-to-b from-[#0A1D45] via-[#061330] to-[#040B1E] px-6 pt-12 pb-8 shadow-[0_38px_100px_rgba(0,0,0,0.85),0_0_75px_rgba(59,130,246,0.28),inset_0_1px_0_rgba(224,242,254,0.28)] sm:px-9 sm:pt-12 sm:pb-9"
      >
        <svg aria-hidden="true" viewBox="0 0 360 120" className="pointer-events-none absolute top-0 left-0 right-0 w-full opacity-25">
          <path d="M24 38 L78 24 L132 56 L190 18 L260 48 L336 28" fill="none" stroke="#93C5FD" strokeWidth="0.9" strokeDasharray="3 4" />
          <circle cx="78" cy="24" r="2.2" fill="#E0F2FE" />
          <circle cx="190" cy="18" r="2.6" fill="#E0F2FE" />
          <circle cx="260" cy="48" r="2" fill="#93C5FD" />
        </svg>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#93C5FD]/50 bg-[#0F2A5E] text-[#EFF6FF] transition-colors hover:bg-[#1D4ED8]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative z-10 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => setWishSealed(true)}
            aria-label="Tap to seal your Christmas wish"
            className="mb-4 flex h-15 w-15 cursor-pointer items-center justify-center rounded-full border border-[#93C5FD]/70 bg-[#1D4ED8]/35 text-[#E0F2FE] shadow-[0_0_36px_rgba(96,165,250,0.42)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
          >
            <Star
              className={`h-7 w-7 transition-all duration-500 ${
                wishSealed ? "fill-[#E0F2FE] text-white" : "text-[#BFDBFE]"
              }`}
              aria-hidden="true"
            />
          </button>

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#BFDBFE]">
            {wishSealed ? "Wish Sealed Under The Stars" : `Gift ${gift.number} · Celestial Wish Card`}
          </p>

          <h2 className="mt-3 font-serif text-[clamp(1.75rem,4.4vw,2.45rem)] font-medium leading-tight tracking-[0.02em] text-[#F8FAFC]">
            {gift.headline}
          </h2>

          <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-[#EFF6FF]">
            {gift.message}
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#D8E8FF]">
            {gift.secondaryParagraph}
          </p>

          <div className="mt-5 w-full rounded-xl border border-[#93C5FD]/30 bg-[#1D4ED8]/18 px-4 py-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#BFDBFE]">
              {gift.keepsakeBadge}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#E0F2FE]">
              {gift.keepsakeDetail}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setWishSealed((prev) => !prev)}
            className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#60A5FA]/60 bg-[#1E40AF]/45 px-4 py-2 text-xs font-medium text-[#EFF6FF] transition-colors hover:bg-[#2563EB]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#BFDBFE]" aria-hidden="true" />
            {wishSealed ? "Send another shooting star" : "Tap to seal a silent wish"}
          </button>

          <blockquote className="mt-4 font-serif text-sm italic leading-relaxed text-[#DBEAFE]">
            &ldquo;{gift.quote}&rdquo;
          </blockquote>

          <p className="mt-3 font-script text-[clamp(1.55rem,3.8vw,1.95rem)] leading-snug text-[#DBEAFE]">
            {gift.signature}
          </p>

          <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_12px_30px_rgba(37,99,235,0.4)] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              {hasUnopenedGifts ? "Open Another Gift" : "View Collection"}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#93C5FD]/50 bg-[#0F2A5E]/80 px-4 py-2.5 text-xs font-medium text-[#EFF6FF] transition-colors hover:bg-[#1D4ED8]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onShare(gift)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#93C5FD]/40 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-[#E0F2FE] transition-colors hover:bg-white/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD]"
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
