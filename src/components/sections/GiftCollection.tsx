"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles, Camera } from "lucide-react";
import type { GiftId } from "@/types";
import { DEFAULT_BACKGROUND_THEME, MYSTERY_GIFTS } from "@/data/gifts";
import { GiftCard } from "@/components/gifts/GiftCard";
import {
  FallbackGiftStage,
  GiftOpeningStatus,
} from "@/components/gifts/GiftOpeningAnimation";
import { useInViewport, useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { fadeUpVariant, staggerContainer } from "@/lib/animations";

const CollectionSceneCanvas = dynamic(
  () =>
    import("@/components/three/ChristmasScene").then(
      (m) => m.CollectionSceneCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center px-4 text-center">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F5C76B]/30 bg-[#071610]/88 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFE5A0]">
          <Sparkles className="h-4 w-4 animate-spin" aria-hidden="true" />
          Preparing your gifts...
        </div>
      </div>
    ),
  }
);

interface GiftCollectionProps {
  hoveredGiftId: GiftId | null;
  focusedGiftId: GiftId | null;
  openingGiftId: GiftId | null;
  openedGiftIds: GiftId[];
  burstCounters: Record<GiftId, number>;
  onHoverGift: (id: GiftId | null) => void;
  onSelectGift: (id: GiftId) => void;
  onReplayGift: (id: GiftId) => void;
  onResetCamera: () => void;
  onResetAllGifts: () => void;
}

export function GiftCollection({
  hoveredGiftId,
  focusedGiftId,
  openingGiftId,
  openedGiftIds,
  burstCounters,
  onHoverGift,
  onSelectGift,
  onReplayGift,
  onResetCamera,
  onResetAllGifts,
}: GiftCollectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInViewport(sectionRef, "320px");
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();

  const openingGift = openingGiftId
    ? MYSTERY_GIFTS.find((g) => g.id === openingGiftId) ?? null
    : null;
  const focusedGift = focusedGiftId
    ? MYSTERY_GIFTS.find((g) => g.id === focusedGiftId) ?? null
    : null;
  const activeHintGift = hoveredGiftId
    ? MYSTERY_GIFTS.find((g) => g.id === hoveredGiftId) ?? null
    : focusedGift;

  const theme = focusedGift
    ? focusedGift.experience.backgroundTheme
    : DEFAULT_BACKGROUND_THEME;

  return (
    <section
      id="collection"
      ref={sectionRef}
      style={{ background: theme.sectionBackdrop }}
      className="relative overflow-hidden py-20 transition-all duration-1000 sm:py-28"
    >
      <div
        aria-hidden="true"
        style={{ background: theme.stageGradient }}
        className="pointer-events-none absolute inset-0 opacity-45 transition-all duration-1000"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.8rem,3.4vw,2.5rem)] leading-tight text-[#FFE29A]">
            Four Unique Worlds
          </p>
          <h2 className="text-safe-shadow mt-2 font-serif text-[clamp(1.95rem,4.2vw,3.15rem)] font-medium leading-[1.12] tracking-tight text-[#F8FAFC]">
            The Mystery Gift Collection
          </h2>
          <p className="mt-4 text-[clamp(0.92rem,1.4vw,1.02rem)] leading-relaxed text-[#D8E0EE]">
            Every box has its own 3D opening animation, atmosphere, emerging
            keepsake, particles, and custom reveal screen. Tap any 3D present
            or select a card below to unwrap it.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F5C76B]/22 bg-[#0B1D16]/86 px-4 py-2 text-xs font-medium text-[#F5F0E6] backdrop-blur-md">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                {MYSTERY_GIFTS.map((g) => (
                  <span
                    key={g.id}
                    style={
                      openedGiftIds.includes(g.id)
                        ? {
                            backgroundColor: g.visual.accentLight,
                            boxShadow: `0 0 10px ${g.visual.accentLight}`,
                          }
                        : undefined
                    }
                    className={`h-2 w-2 rotate-45 transition-all duration-300 ${
                      openedGiftIds.includes(g.id) ? "" : "bg-white/30"
                    }`}
                  />
                ))}
              </span>
              <span>
                {openedGiftIds.length} of {MYSTERY_GIFTS.length} unwrapped
              </span>
            </div>

            {focusedGiftId && (
              <button
                type="button"
                disabled={Boolean(openingGiftId)}
                onClick={onResetCamera}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/55 bg-[#2A0E12]/90 px-4 py-2 text-xs font-medium text-[#FFE8B0] transition-colors hover:bg-[#3F141A] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Wide View
              </button>
            )}

            {openedGiftIds.length > 0 && (
              <button
                type="button"
                onClick={onResetAllGifts}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/28 bg-[#0B1D16]/90 px-4 py-2 text-xs font-medium text-[#F5F0E6] transition-colors hover:border-[#F5C76B]/60 hover:text-[#FFE9B3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Re-wrap All
              </button>
            )}
          </div>
        </motion.div>

        {/* Interactive 3D Stage */}
        <div
          style={{
            background: theme.stageGradient,
            borderColor: theme.stageBorder,
          }}
          className="relative mt-9 flex flex-col overflow-hidden rounded-[26px] border shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,214,0.12)] transition-all duration-1000"
        >
          <div className="relative h-[390px] w-full sm:h-[460px] lg:h-[510px]">
            <GiftOpeningStatus gift={openingGift} />

            {inView ? (
              <CollectionSceneCanvas
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                hoveredGiftId={hoveredGiftId}
                focusedGiftId={focusedGiftId}
                openedGiftIds={openedGiftIds}
                burstCounters={burstCounters}
                onHoverGift={onHoverGift}
                onSelectGift={onSelectGift}
                fallback={
                  <FallbackGiftStage
                    openedGiftIds={openedGiftIds}
                    onSelectGift={onSelectGift}
                  />
                }
              />
            ) : (
              <FallbackGiftStage
                openedGiftIds={openedGiftIds}
                onSelectGift={onSelectGift}
              />
            )}
          </div>

          {/* Dedicated opaque footer strip below the WebGL viewport — ZERO overlap with 3D gifts! */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5C76B]/18 bg-[#06130E]/94 px-4 py-3 text-xs backdrop-blur-md sm:px-6">
            <span className="font-medium text-[#F1F5F9]">
              {activeHintGift
                ? `Gift ${activeHintGift.number}: ${activeHintGift.title}`
                : "Tip: Click any 3D box above or pick a card below to unwrap"}
            </span>
            <span
              className="font-medium"
              style={{ color: theme.statusText }}
            >
              {activeHintGift
                ? `${activeHintGift.moodLabel} · ${activeHintGift.experience.animationBadge}`
                : "4 Unique Opening Animations"}
            </span>
          </div>
        </div>

        {/* Always-readable Gift Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {MYSTERY_GIFTS.map((gift) => (
            <motion.div key={gift.id} variants={fadeUpVariant} className="h-full">
              <GiftCard
                gift={gift}
                isHovered={hoveredGiftId === gift.id}
                isActive={focusedGiftId === gift.id}
                isOpened={openedGiftIds.includes(gift.id)}
                isOpening={openingGiftId === gift.id}
                disabled={Boolean(openingGiftId)}
                onHover={(hover) => onHoverGift(hover ? gift.id : null)}
                onSelect={() => onSelectGift(gift.id)}
                onReplay={() => onReplayGift(gift.id)}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
