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
    <motion.article
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      whileHover={disabled ? undefined : { y: -3 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{
        borderColor:
          isActive || isHovered
            ? gift.experience.backgroundTheme.statusBorder
            : undefined,
      }}
      className={cn(
        "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-[#0E241C]/92 to-[#071510]/95 p-5 text-left backdrop-blur-xl transition-all duration-300",
        isActive || isHovered
          ? "shadow-[0_18px_42px_rgba(0,0,0,0.58)]"
          : isOpened
          ? "border-[#F5C76B]/45"
          : "border-[#F5C76B]/20 hover:border-[#F5C76B]/58"
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-10 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-35"
        style={{ background: gift.visual.accentLight }}
      />

      <div className="relative z-10 flex flex-1 flex-col">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: gift.experience.backgroundTheme.statusText }}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full border border-white/40"
              style={{
                background: `linear-gradient(135deg, ${gift.visual.boxColor}, ${gift.visual.ribbonColor})`,
              }}
            />
            Gift {gift.number}
          </span>

          {isOpened ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/18 px-2.5 py-0.5 text-[11px] font-medium text-[#FFF0C2]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Opened
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-white/18 bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-[#E2E8F0]">
              {gift.experience.animationBadge}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-[#F8FAFC]">
          {gift.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#D5DCE8]">
          {gift.teaser}
        </p>

        <p
          className="mt-2.5 text-xs font-medium"
          style={{ color: gift.experience.backgroundTheme.statusText }}
        >
          Atmosphere: {gift.moodLabel}
        </p>

        <div className="mt-auto flex flex-col gap-2 pt-5">
          <button
            type="button"
            disabled={disabled}
            onClick={onSelect}
            onFocus={() => onHover(true)}
            onBlur={() => onHover(false)}
            aria-label={`${isOpened ? "View surprise for" : "Open"} ${gift.title}`}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F5C76B]/45 bg-[#F5C76B]/16 px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#FFF4D2] transition-all hover:border-[#F5C76B] hover:bg-[#F5C76B]/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] disabled:cursor-not-allowed disabled:opacity-65"
          >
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
                Open Gift
              </>
            )}
          </button>

          {isOpened && (
            <button
              type="button"
              disabled={disabled}
              onClick={onReplay}
              aria-label={`Replay ${gift.title} opening animation`}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay Animation
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
