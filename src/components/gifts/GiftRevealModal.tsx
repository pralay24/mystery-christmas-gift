"use client";

import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import type { GiftData } from "@/types";
import { GoldenLuxuryReveal } from "./reveals/GoldenLuxuryReveal";
import { RedSurpriseReveal } from "./reveals/RedSurpriseReveal";
import { MidnightWishReveal } from "./reveals/MidnightWishReveal";
import { ChristmasSpecialReveal } from "./reveals/ChristmasSpecialReveal";

interface GiftRevealModalProps {
  gift: GiftData | null;
  open: boolean;
  hasUnopenedGifts: boolean;
  onClose: () => void;
  onReplay: (gift: GiftData) => void;
  onOpenAnother: () => void;
  onShare: (gift: GiftData) => void;
}

export function GiftRevealModal({
  gift,
  open,
  hasUnopenedGifts,
  onClose,
  onReplay,
  onOpenAnother,
  onShare,
}: GiftRevealModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const shared = gift
    ? {
        gift,
        hasUnopenedGifts,
        onClose,
        onReplay: () => onReplay(gift),
        onOpenAnother,
        onShare,
      }
    : null;

  return (
    <AnimatePresence mode="wait">
      {open && gift && shared && (
        gift.experience.revealTheme === "luxury-card" ? (
          <GoldenLuxuryReveal key={gift.id} {...shared} />
        ) : gift.experience.revealTheme === "friendship-confetti" ? (
          <RedSurpriseReveal key={gift.id} {...shared} />
        ) : gift.experience.revealTheme === "floating-wish" ? (
          <MidnightWishReveal key={gift.id} {...shared} />
        ) : (
          <ChristmasSpecialReveal key={gift.id} {...shared} />
        )
      )}
    </AnimatePresence>
  );
}
