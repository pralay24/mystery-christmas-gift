"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { GiftData, GiftId } from "@/types";
import { MYSTERY_GIFTS } from "@/data/gifts";
import { cn } from "@/lib/utils";

export function GiftOpeningStatus({ gift }: { gift: GiftData | null }) {
  return (
    <AnimatePresence>
      {gift && (
        <motion.div
          key={gift.id}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            borderColor: gift.experience.backgroundTheme.statusBorder,
            color: gift.experience.backgroundTheme.statusText,
          }}
          className="pointer-events-none absolute top-4 left-1/2 z-20 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center justify-center gap-2 rounded-2xl border bg-[#050810]/94 px-4 py-2.5 text-center text-xs font-medium leading-snug tracking-[0.08em] uppercase shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl"
        >
          <Sparkles
            className="h-3.5 w-3.5 shrink-0 animate-pulse"
            style={{ color: gift.visual.accentLight }}
            aria-hidden="true"
          />
          <span>{gift.experience.openingLabel}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Pure CSS/SVG 3D Fallback used if WebGL is unavailable or throws an error.
 */
export function FallbackHeroGift() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.28),rgba(198,40,40,0.14)_45%,transparent_72%)] blur-2xl"
      />
      <motion.div
        animate={{ y: [0, -14, 0], rotateZ: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-56 w-56 sm:h-64 sm:w-64"
      >
        <div className="absolute inset-x-3 top-14 bottom-2 rounded-2xl border border-[#F5C76B]/45 bg-gradient-to-br from-[#8E1E2B] via-[#681B2B] to-[#3B0D18] shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_45px_rgba(245,199,107,0.2)]" />
        <div className="absolute inset-x-0 top-9 h-12 rounded-xl border border-[#F5C76B]/60 bg-gradient-to-r from-[#681B2B] via-[#9C2332] to-[#521320] shadow-xl" />
        <div className="absolute inset-y-9 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-r from-[#B88835] via-[#F5C76B] to-[#C2913E]" />
        <div className="absolute top-[52%] inset-x-3 h-7 bg-gradient-to-b from-[#F5C76B] to-[#B88835] opacity-90" />
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
          <div className="h-12 w-12 -rotate-12 rounded-full border-4 border-[#F5C76B] bg-[#D6AD64]/30" />
          <div className="h-12 w-12 rotate-12 rounded-full border-4 border-[#F5C76B] bg-[#D6AD64]/30" />
        </div>
      </motion.div>
    </div>
  );
}

export function FallbackGiftStage({
  openedGiftIds,
  onSelectGift,
}: {
  openedGiftIds: GiftId[];
  onSelectGift: (id: GiftId) => void;
}) {
  return (
    <div className="grid h-full w-full grid-cols-2 place-items-center gap-4 p-5 sm:grid-cols-4 sm:gap-8 sm:p-10">
      {MYSTERY_GIFTS.map((gift) => {
        const opened = openedGiftIds.includes(gift.id);
        return (
          <button
            key={gift.id}
            type="button"
            onClick={() => onSelectGift(gift.id)}
            className={cn(
              "group relative flex w-full max-w-[165px] cursor-pointer flex-col items-center gap-3 rounded-2xl border border-white/18 bg-[#080E1E]/85 p-4 transition-all hover:-translate-y-1 hover:border-[#F5C76B]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
            )}
          >
            <div className="relative h-24 w-24">
              <motion.div
                animate={{ y: opened ? -14 : 0, rotate: opened ? -18 : 0 }}
                className="absolute inset-x-1 top-2 z-10 h-6 rounded-md border border-white/25 shadow-lg"
                style={{ backgroundColor: gift.visual.boxColor }}
              >
                <div
                  className="mx-auto h-full w-4"
                  style={{ backgroundColor: gift.visual.ribbonColor }}
                />
              </motion.div>
              <div
                className="absolute inset-x-2 top-7 bottom-2 rounded-md border border-white/20 shadow-xl"
                style={{
                  background: `linear-gradient(145deg, ${gift.visual.boxColor}, ${gift.visual.boxSecondaryColor})`,
                }}
              >
                <div
                  className="mx-auto h-full w-4"
                  style={{ backgroundColor: gift.visual.ribbonColor }}
                />
              </div>
              {opened && (
                <div
                  aria-hidden="true"
                  className="absolute top-3 left-1/2 h-10 w-10 -translate-x-1/2 rounded-full blur-md"
                  style={{ backgroundColor: gift.visual.glowColor }}
                />
              )}
            </div>
            <span className="text-center font-serif text-sm font-medium text-[#F8FAFC]">
              {gift.shortTitle}
            </span>
          </button>
        );
      })}
    </div>
  );
}
