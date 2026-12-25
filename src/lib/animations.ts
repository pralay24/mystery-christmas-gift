import type { Variants, Transition } from "framer-motion";

export const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

export const luxeTransition: Transition = {
  duration: 0.65,
  ease: LUXE_EASE,
};

/**
 * Keeps text readable (opacity: 1) even if an intersection observer or animation
 * is delayed or skipped, while preserving smooth vertical entrance polish.
 */
export const fadeUpVariant: Variants = {
  hidden: { opacity: 1, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: LUXE_EASE },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

export const modalBackdropVariant: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.25, ease: "easeIn" } },
};

export const modalCardVariant: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: LUXE_EASE },
  },
  exit: {
    opacity: 0,
    y: 18,
    scale: 0.97,
    transition: { duration: 0.26, ease: "easeIn" },
  },
};
