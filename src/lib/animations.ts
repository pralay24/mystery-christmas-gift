import type { Variants, Transition } from "framer-motion";

export const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

export const luxeTransition: Transition = {
  duration: 0.75,
  ease: LUXE_EASE,
};

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: LUXE_EASE },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

export const modalBackdropVariant: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.38, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.28, ease: "easeIn" } },
};

export const modalCardVariant: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: LUXE_EASE },
  },
  exit: {
    opacity: 0,
    y: 22,
    scale: 0.96,
    transition: { duration: 0.3, ease: "easeIn" },
  },
};
