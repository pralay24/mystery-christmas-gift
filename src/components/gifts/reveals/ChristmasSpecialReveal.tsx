"use client";

import { motion } from "framer-motion";
import { Gift, RotateCcw, Share2, Sparkles, X } from "lucide-react";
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

const FIREWORK_SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  return {
    dx: Math.cos(angle) * (62 + (i % 3) * 26),
    dy: Math.sin(angle) * (62 + (i % 3) * 26),
    color: i % 3 === 0 ? "#F5C76B" : i % 3 === 1 ? "#FFF4CC" : "#6EE7B7",
  };
});

export function ChristmasSpecialReveal({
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
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Christmas special celebration: ${gift.headline}`}
    >
      <button
        type="button"
        aria-label="Close christmas special"
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-pointer bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.22),rgba(6,40,31,0.95)_48%,rgba(3,12,9,0.98)_85%)] backdrop-blur-lg"
      />

      {/* Fireworks bursts strictly behind card (z-0) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[18%] left-[14%]">
          {FIREWORK_SPARKS.map((s, i) => (
            <motion.span
              key={`fw1-${i}`}
              style={{ backgroundColor: s.color }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
              animate={{ x: s.dx, y: s.dy, opacity: [0, 0.9, 0], scale: [0.6, 1.25, 0] }}
              transition={{ duration: 2.0, delay: i * 0.02, repeat: Infinity, repeatDelay: 1.5, ease: "easeOut" }}
              className="absolute h-2 w-2 rounded-full shadow-[0_0_12px_2px_rgba(245,199,107,0.7)]"
            />
          ))}
        </div>
        <div className="absolute top-[22%] right-[14%]">
          {FIREWORK_SPARKS.map((s, i) => (
            <motion.span
              key={`fw2-${i}`}
              style={{ backgroundColor: s.color }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
              animate={{ x: s.dx, y: s.dy, opacity: [0, 0.9, 0], scale: [0.6, 1.25, 0] }}
              transition={{ duration: 2.0, delay: 0.9 + i * 0.02, repeat: Infinity, repeatDelay: 1.5, ease: "easeOut" }}
              className="absolute h-2 w-2 rounded-full shadow-[0_0_12px_2px_rgba(245,199,107,0.7)]"
            />
          ))}
        </div>
      </div>

      {/* Festive Forest Celebration Card (z-10, NO horizontal text distortion!) */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.95, transition: { duration: 0.25 } }}
        transition={{ duration: 0.55, ease: LUXE_EASE }}
        className="relative z-10 w-full max-w-2xl max-h-[90svh] overflow-y-auto rounded-[28px] border border-[#F5C76B]/60 bg-gradient-to-br from-[#0A3026] via-[#07221B] to-[#041410] shadow-[0_40px_110px_rgba(0,0,0,0.85),0_0_80px_rgba(16,185,129,0.2)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/55 bg-[#0B352A] text-[#FFF0C2] transition-colors hover:bg-[#145141] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 items-center gap-6 px-6 pt-12 pb-8 sm:grid-cols-12 sm:p-10">
          <div className="flex flex-col items-center justify-center sm:col-span-5">
            <motion.svg
              viewBox="0 0 180 220"
              className="h-44 w-36 drop-shadow-[0_0_28px_rgba(245,199,107,0.32)] sm:h-56 sm:w-44"
              fill="none"
              aria-hidden="true"
              initial={{ scale: 0.85, opacity: 0.9 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: LUXE_EASE }}
            >
              <circle cx="90" cy="112" r="76" fill="url(#treeHalo)" />
              <path d="M90 14 L95 26 L108 27 L98 35 L101 48 L90 40 L79 48 L82 35 L72 27 L85 26 Z" fill="#FFE6A6" />
              <polygon points="90,42 54,96 126,96" fill="#177259" />
              <polygon points="90,74 42,138 138,138" fill="#125C47" />
              <polygon points="90,108 28,182 152,182" fill="#0D4737" />
              <rect x="78" y="182" width="24" height="22" rx="3" fill="#B88732" />
              <path d="M68 88 Q90 98 112 88 M56 128 Q90 142 124 128 M42 168 Q90 184 138 168" stroke="#F5C76B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <circle cx="76" cy="84" r="4" fill="#F5C76B" />
              <circle cx="106" cy="112" r="4.5" fill="#EF4444" />
              <circle cx="68" cy="126" r="3.5" fill="#FFFFFF" />
              <circle cx="118" cy="158" r="4.5" fill="#F5C76B" />
              <circle cx="62" cy="166" r="4" fill="#EF4444" />
              <circle cx="92" cy="148" r="3.5" fill="#FFE8A6" />
              <defs>
                <radialGradient id="treeHalo" cx="0.5" cy="0.5" r="0.5">
                  <stop stopColor="#F5C76B" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#10B981" stopOpacity="0" />
                </radialGradient>
              </defs>
            </motion.svg>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/16 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFF0C2]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              December 25 Edition
            </span>
          </div>

          <div className="text-center sm:col-span-7 sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A7F3D0]">
              Gift {gift.number} · {gift.surpriseType}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.75rem,4.4vw,2.45rem)] font-medium leading-tight tracking-tight text-[#FFF8E8]">
              {gift.headline}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#F0FDF4]">
              {gift.message}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#D1FAE5]">
              {gift.secondaryParagraph}
            </p>

            <div className="mt-4 rounded-xl border border-[#F5C76B]/30 bg-white/[0.06] px-4 py-2.5 text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FFE5A0]">
                {gift.keepsakeBadge}
              </p>
              <p className="mt-0.5 text-xs text-[#E6F8EF]">{gift.keepsakeDetail}</p>
            </div>

            <blockquote className="mt-4 font-serif text-sm italic leading-relaxed text-[#FFEAB8]">
              &ldquo;{gift.quote}&rdquo;
            </blockquote>

            <p className="mt-3 font-script text-[clamp(1.6rem,3.8vw,2rem)] leading-snug text-[#FFE29A]">
              {gift.signature}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <button
                type="button"
                onClick={onOpenAnother}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-[#FFE6A6] to-[#C8963E] px-5 py-2.5 text-xs font-semibold text-[#141C16] shadow-lg transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE6A6]"
              >
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                {hasUnopenedGifts ? "Open Another Gift" : "Back To Gifts"}
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#6EE7B7]/50 bg-[#0F4637] px-4 py-2.5 text-xs font-medium text-[#ECFDF5] transition-colors hover:bg-[#17614D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => onShare(gift)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/45 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-[#FFF0C2] transition-colors hover:bg-white/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
