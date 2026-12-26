"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import type { GiftData, GiftId } from "@/types";
import { MYSTERY_GIFTS, getGiftById } from "@/data/gifts";
import { Loader } from "@/components/ui/Loader";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { SnowfallOverlay } from "@/components/ui/SnowfallOverlay";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { GiftCollection } from "@/components/sections/GiftCollection";
import { SantaMessage } from "@/components/sections/SantaMessage";
import { WishWall } from "@/components/sections/WishWall";
import { Countdown } from "@/components/sections/Countdown";
import { FinalMessage } from "@/components/sections/FinalMessage";
import { GiftRevealModal } from "@/components/gifts/GiftRevealModal";
import { useSound } from "@/hooks/useSound";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { scrollToSection, shareContent } from "@/lib/utils";

const INITIAL_BURSTS: Record<GiftId, number> = {
  "golden-mystery": 0,
  "red-surprise": 0,
  "midnight-present": 0,
  "christmas-special": 0,
};

export function MysteryGiftExperience() {
  const { enabled: soundEnabled, toggleSound, play } = useSound();
  const reducedMotion = usePrefersReducedMotion();

  const [showIntro, setShowIntro] = useState(true);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [snowHydrated, setSnowHydrated] = useState(false);
  const [hoveredGiftId, setHoveredGiftId] = useState<GiftId | null>(null);
  const [focusedGiftId, setFocusedGiftId] = useState<GiftId | null>(null);
  const [openingGiftId, setOpeningGiftId] = useState<GiftId | null>(null);
  const [openedGiftIds, setOpenedGiftIds] = useState<GiftId[]>([]);
  const [modalGiftId, setModalGiftId] = useState<GiftId | null>(null);
  const [burstCounters, setBurstCounters] =
    useState<Record<GiftId, number>>(INITIAL_BURSTS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const sharedHandledRef = useRef(false);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduled();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearScheduled]);

  const showToast = useCallback(
    (message: string, tone: ToastMessage["tone"] = "success") => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3400);
    },
    []
  );

  // Handle shared ?gift=... URLs gracefully after intro finishes
  useEffect(() => {
    if (showIntro || sharedHandledRef.current) return;
    sharedHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const giftParam = params.get("gift");
    const gift = getGiftById(giftParam);
    if (gift) {
      const id = window.setTimeout(() => {
        scrollToSection("collection");
        setHoveredGiftId(gift.id);
        setFocusedGiftId(gift.id);
        showToast(`Someone shared "${gift.title}" with you — tap to unwrap!`, "info");
      }, 350);
      timersRef.current.push(id);
    }
  }, [showIntro, showToast]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mcg-snow-enabled");
      if (saved === "true" || saved === "false") {
        setSnowEnabled(saved === "true");
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setSnowEnabled(false);
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setSnowHydrated(true);
    }
  }, []);

  const handleToggleSnow = useCallback(() => {
    play("click");
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("mcg-snow-enabled", String(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, [play]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const runOpeningSequence = useCallback(
    (gift: GiftData) => {
      setFocusedGiftId(gift.id);
      setHoveredGiftId(gift.id);
      setOpeningGiftId(gift.id);

      const lidTimer = window.setTimeout(
        () => {
          setOpenedGiftIds((prev) =>
            prev.includes(gift.id) ? prev : [...prev, gift.id]
          );
          setBurstCounters((prev) => ({
            ...prev,
            [gift.id]: prev[gift.id] + 1,
          }));
          play(gift.experience.openSoundKey);
        },
        reducedMotion ? 60 : gift.experience.lidDelayMs
      );

      const revealTimer = window.setTimeout(
        () => {
          setOpeningGiftId(null);
          setModalGiftId(gift.id);
          play(gift.experience.revealSoundKey);
        },
        reducedMotion ? 280 : gift.experience.revealDelayMs
      );

      timersRef.current.push(lidTimer, revealTimer);
    },
    [play, reducedMotion]
  );

  const handleSelectGift = useCallback(
    (id: GiftId) => {
      // Prevent multiple opening animations from running simultaneously
      if (openingGiftId) return;
      const gift = getGiftById(id);
      if (!gift) return;
      clearScheduled();

      const alreadyOpened = openedGiftIds.includes(id);
      play("select");

      if (alreadyOpened) {
        setFocusedGiftId(id);
        setHoveredGiftId(id);
        setBurstCounters((prev) => ({ ...prev, [id]: prev[id] + 1 }));
        const modalTimer = window.setTimeout(
          () => {
            setModalGiftId(id);
            play(gift.experience.revealSoundKey);
          },
          reducedMotion ? 100 : 480
        );
        timersRef.current.push(modalTimer);
        return;
      }

      runOpeningSequence(gift);
    },
    [clearScheduled, openingGiftId, openedGiftIds, play, reducedMotion, runOpeningSequence]
  );

  const handleReplayGift = useCallback(
    (id: GiftId) => {
      if (openingGiftId) return;
      const gift = getGiftById(id);
      if (!gift) return;
      clearScheduled();
      play("click");

      // Close modal, re-wrap ONLY this single gift, then replay its exact unique timeline
      setModalGiftId(null);
      setFocusedGiftId(gift.id);
      setHoveredGiftId(gift.id);
      setOpeningGiftId(gift.id);
      setOpenedGiftIds((prev) => prev.filter((item) => item !== gift.id));

      const restartTimer = window.setTimeout(
        () => {
          runOpeningSequence(gift);
        },
        reducedMotion ? 180 : gift.visual.hasUnfoldingWalls ? 920 : 720
      );
      timersRef.current.push(restartTimer);
    },
    [clearScheduled, openingGiftId, play, reducedMotion, runOpeningSequence]
  );

  const handleCloseModal = useCallback(() => {
    play("click");
    // Restore exact gift selection state behind the modal
    const current = modalGiftId;
    setModalGiftId(null);
    if (current) {
      setFocusedGiftId(current);
      setHoveredGiftId(current);
    }
  }, [modalGiftId, play]);

  const handleOpenAnother = useCallback(() => {
    play("click");
    setModalGiftId(null);
    setFocusedGiftId(null);
    setHoveredGiftId(null);
    const id = window.setTimeout(() => {
      scrollToSection("collection");
    }, 160);
    timersRef.current.push(id);
  }, [play]);

  const handleResetCamera = useCallback(() => {
    if (openingGiftId) return;
    play("click");
    setFocusedGiftId(null);
    setHoveredGiftId(null);
  }, [openingGiftId, play]);

  const handleResetAllGifts = useCallback(() => {
    clearScheduled();
    play("click");
    setModalGiftId(null);
    setOpeningGiftId(null);
    setFocusedGiftId(null);
    setHoveredGiftId(null);
    setOpenedGiftIds([]);
    showToast("All four mystery gifts have been re-wrapped!", "info");
  }, [clearScheduled, play, showToast]);

  const handleShareGift = useCallback(
    async (gift: GiftData) => {
      play("click");
      const url = new URL(window.location.href);
      url.searchParams.set("gift", gift.id);
      const result = await shareContent({
        title: `Mystery Christmas Gift — ${gift.title}`,
        text: gift.shareText,
        url: url.toString(),
      });
      if (result === "copied") {
        showToast("Surprise link copied — share the magic!");
      } else if (result === "shared") {
        showToast("Your Christmas surprise has been shared!");
      } else {
        showToast("Unable to share automatically from this browser.", "info");
      }
    },
    [play, showToast]
  );

  const modalGift = modalGiftId
    ? MYSTERY_GIFTS.find((g) => g.id === modalGiftId) ?? null
    : null;
  const hasUnopenedGifts = openedGiftIds.length < MYSTERY_GIFTS.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#06110D] text-[#FDFBF7]">
        <Loader visible={showIntro} onComplete={handleIntroComplete} />

        <SnowfallOverlay
          active={snowHydrated && !showIntro && snowEnabled}
          reducedMotion={reducedMotion}
        />

        <Navbar
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          snowEnabled={snowEnabled}
          onToggleSnow={handleToggleSnow}
          openedCount={openedGiftIds.length}
          totalGifts={MYSTERY_GIFTS.length}
          onNavClick={() => play("click")}
        />

        <main>
          <Hero
            ready={!showIntro}
            onDiscoverClick={() => play("select")}
            onMagicClick={() => play("click")}
          />

          <GiftCollection
            hoveredGiftId={hoveredGiftId}
            focusedGiftId={focusedGiftId}
            openingGiftId={openingGiftId}
            openedGiftIds={openedGiftIds}
            burstCounters={burstCounters}
            onHoverGift={setHoveredGiftId}
            onSelectGift={handleSelectGift}
            onReplayGift={handleReplayGift}
            onResetCamera={handleResetCamera}
            onResetAllGifts={handleResetAllGifts}
          />

          <SantaMessage onActionClick={() => play("click")} />

          <WishWall
            onWishSuccess={(msg) => showToast(msg, "success")}
            onWishError={(msg) => showToast(msg, "error")}
            onInteractionSound={() => play("click")}
          />

          <Countdown />

          <FinalMessage onBackToTop={() => play("click")} />
        </main>

        <Footer onNavClick={() => play("click")} />

        <GiftRevealModal
          gift={modalGift}
          open={Boolean(modalGift)}
          hasUnopenedGifts={hasUnopenedGifts}
          onClose={handleCloseModal}
          onReplay={(gift) => handleReplayGift(gift.id)}
          onOpenAnother={handleOpenAnother}
          onShare={handleShareGift}
        />

        <Toast toast={toast} />
      </div>
    </MotionConfig>
  );
}
