"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Gift, RotateCcw, Sparkles } from "lucide-react";
import type { GiftData } from "@/types";
import { cn } from "@/lib/utils";

interface GiftCardProps {
  gift: GiftData;
  isHovered: boolean;
  isActive: boolean;
  isOpened: boolean;
  isOpening: boolean;
  disabled?: boolean;
  onHover: (hover: boolean) => void;
  onSelect: () => void;
  onReplay: () => void;
}

export function GiftCard({
  gift,
  isHovered,
  isActive,
  isOpened,
  isOpening,
  disabled = false,
  onHover,
  onSelect,
  onReplay,
}: GiftCardProps) {
  return (
    <motion.div
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      whileHover={disabled ? undefined : { y: -4 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={{
        borderColor:
          isActive || isHovered
            ? gift.experience.backgroundTheme.statusBorder
            : undefined,
      }}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border p-5 text-left backdrop-blur-xl transition-all duration-300",
        isActive || isHovered
          ? "bg-white/[0.09] shadow-[0_18px_42px_rgba(0,0,0,0.48)]"
          : isOpened
          ? "border-[#F5C76B]/26 bg-white/[0.05]"
          : "border-white/12 bg-white/[0.035]",
        disabled && !isOpening && "opacity-60"
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-50"
        style={{ background: gift.visual.accentLight }}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        aria-label={`${isOpened ? "View surprise for" : "Unwrap"} ${gift.title}`}
        className="relative z-10 flex flex-1 cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] rounded-lg disabled:cursor-not-allowed"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em]"
            style={{ color: gift.experience.backgroundTheme.statusText }}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full border border-white/35"
              style={{
                background: `linear-gradient(135deg, ${gift.visual.boxColor}, ${gift.visual.ribbonColor})`,
              }}
            />
            Gift {gift.number}
          </span>

          {isOpened ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C76B]/35 bg-[#F5C76B]/12 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#FFE8B0]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Opened
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#CBD5E1]">
              {gift.experience.animationBadge}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-serif text-lg font-medium text-[#F8FAFC] transition-colors group-hover:text-white">
          {gift.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#A9B2C3]">
          {gift.teaser}
        </p>

        <div
          className="mt-auto flex w-full items-center justify-between pt-4 text-xs font-medium"
          style={{ color: gift.visual.accentLight }}
        >
          <span className="inline-flex items-center gap-1.5">
            {isOpening ? (
              <>
                <Sparkles className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Opening...
              </>
            ) : isOpened ? (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                View Surprise
              </>
            ) : (
              <>
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                Unwrap Gift
              </>
            )}
          </span>
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </div>
      </button>

      {isOpened && (
        <button
          type="button"
          disabled={disabled}
          onClick={onReplay}
          aria-label={`Replay ${gift.title} opening animation`}
          className="relative z-20 mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:border-white/30 hover:bg-white/[0.09] hover:text-white disabled:cursor-not-allowed"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Replay Animation
        </button>
      )}
    </motion.div>
  );
}
