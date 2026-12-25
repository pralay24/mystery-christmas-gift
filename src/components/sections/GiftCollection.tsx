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
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#D6AD64]">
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
      {/* Dynamic atmosphere glow halo */}
      <div
        aria-hidden="true"
        style={{ background: theme.stageGradient }}
        className="pointer-events-none absolute inset-0 opacity-45 transition-all duration-1000"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-script text-3xl text-[#F5C76B] sm:text-4xl">
            Four Unique Worlds
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
            The Mystery Gift Collection
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A9B2C3] sm:text-base">
            Each present hides its own 3D opening choreography, atmosphere,
            emerging keepsake, particle storm, and custom reveal experience.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-[#CBD5E1] backdrop-blur-md">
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
                      openedGiftIds.includes(g.id) ? "" : "bg-white/20"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/35 bg-[#F5C76B]/10 px-4 py-2 text-xs font-medium text-[#FFE8B0] transition-colors hover:bg-[#F5C76B]/18 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Wide View
              </button>
            )}

            {openedGiftIds.length > 0 && (
              <button
                type="button"
                onClick={onResetAllGifts}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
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
          className="relative mt-10 h-[430px] w-full overflow-hidden rounded-[28px] border shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,214,0.12)] transition-all duration-1000 sm:h-[500px] lg:h-[550px]"
        >
          <GiftOpeningStatus gift={openingGift} />

          <div className="pointer-events-none absolute right-5 bottom-4 left-5 z-10 flex items-center justify-between text-[11px] tracking-[0.12em] text-[#CBD5E1]/90 uppercase">
            <span>
              {activeHintGift
                ? `${activeHintGift.number} · ${activeHintGift.title}`
                : "Click any gift box to unwrap"}
            </span>
            <span
              className="hidden sm:inline"
              style={{ color: theme.statusText }}
            >
              {activeHintGift
                ? `${activeHintGift.moodLabel} · ${activeHintGift.experience.animationBadge}`
                : "Interactive 3D Stage"}
            </span>
          </div>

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

        {/* Bidirectionally synced Gift Cards with individual Replay controls */}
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
