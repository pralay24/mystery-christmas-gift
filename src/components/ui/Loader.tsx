"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

interface LoaderProps {
  visible: boolean;
  onComplete: () => void;
}

const LIGHT_POSITIONS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return {
    left: `${4 + t * 92}%`,
    top: `${6 + Math.sin(t * Math.PI) * 10}%`,
  };
});

const INTRO_SNOW = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: (i % 3) + 2,
  duration: 4.5 + (i % 5) * 0.9,
  delay: (i % 7) * 0.28,
}));

const INTRO_GOLD = Array.from({ length: 16 }, (_, i) => ({
  left: `${12 + ((i * 43) % 76)}%`,
  top: `${18 + ((i * 29) % 62)}%`,
  size: i % 4 === 0 ? 4.5 : 3,
}));

export function Loader({ visible, onComplete }: LoaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const completedRef = useRef(false);

  useEffect(() => {
    if (!visible || !containerRef.current) return;
    completedRef.current = false;

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    // Safety fallback so intro can never trap a user
    const safetyTimer = window.setTimeout(finish, 5200);

    if (reducedMotion) {
      const id = window.setTimeout(finish, 900);
      return () => {
        window.clearTimeout(id);
        window.clearTimeout(safetyTimer);
      };
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });

      tl.fromTo(
        ".intro-gold-dot",
        { opacity: 0.2, scale: 0.6 },
        {
          opacity: 0.85,
          scale: 1,
          duration: 0.7,
          stagger: { amount: 0.4, from: "center" },
          ease: "power2.out",
        }
      )
        .fromTo(
          ".intro-bulb",
          { opacity: 0.35, scale: 0.8 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            stagger: 0.05,
            ease: "back.out(2)",
          },
          "-=0.4"
        )
        .fromTo(
          ".intro-gift",
          { y: 16, scale: 0.88 },
          { y: 0, scale: 1, duration: 0.7, ease: "power3.out" },
          "-=0.45"
        )
        .fromTo(
          ".intro-title",
          { y: 14 },
          { y: 0, duration: 0.6, ease: "power3.out" },
          "-=0.35"
        )
        .fromTo(
          ".intro-subtitle",
          { y: 10 },
          { y: 0, duration: 0.5, ease: "power2.out" },
          "-=0.35"
        )
        .fromTo(
          ".intro-progress",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.05, ease: "power1.inOut" },
          "-=0.45"
        )
        .to({}, { duration: 0.25 });
    }, containerRef);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [visible, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#06110D] px-6 py-20"
          aria-label="Opening Mystery Christmas Gift"
          role="dialog"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(245,199,107,0.16),rgba(168,28,38,0.22)_38%,rgba(6,17,13,0.98)_74%)]"
          />

          {/* Christmas fairy lights garland (behind content) */}
          <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 right-0 z-0 h-32">
            <svg viewBox="0 0 1200 130" className="h-full w-full opacity-40" preserveAspectRatio="none">
              <path d="M 0 16 Q 600 112 1200 16" fill="none" stroke="rgba(214,173,100,0.45)" strokeWidth="1.2" />
            </svg>
            {LIGHT_POSITIONS.map((b, idx) => (
              <span
                key={idx}
                style={{ left: b.left, top: b.top }}
                className="intro-bulb absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE8AC] shadow-[0_0_16px_5px_rgba(245,199,107,0.68)]"
              />
            ))}
          </div>

          {/* Snow & gold particles strictly behind UI layer */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            {!reducedMotion &&
              INTRO_SNOW.map((s, idx) => (
                <span
                  key={idx}
                  style={{
                    left: s.left,
                    width: s.size,
                    height: s.size,
                    animationDuration: `${s.duration}s`,
                    animationDelay: `${s.delay}s`,
                  }}
                  className="intro-snow-flake absolute -top-4 rounded-full bg-white/65 blur-[0.4px]"
                />
              ))}
            {INTRO_GOLD.map((dot, idx) => (
              <span
                key={idx}
                style={{ left: dot.left, top: dot.top, width: dot.size, height: dot.size }}
                className="intro-gold-dot absolute rounded-full bg-[#F5C76B]/85 shadow-[0_0_12px_2px_rgba(245,199,107,0.55)]"
              />
            ))}
          </div>

          {/* Foreground copy layer — always legible (opacity 1) */}
          <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
            <div className="intro-gift relative mb-7 flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
              <div aria-hidden="true" className="absolute inset-0 rounded-full bg-[#F5C76B]/22 blur-2xl" />
              <svg
                viewBox="0 0 120 120"
                className="relative h-20 w-20 drop-shadow-[0_0_24px_rgba(245,199,107,0.5)] sm:h-24 sm:w-24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M60 36 C42 18, 22 24, 32 39 C39 48, 52 40, 60 36 Z" fill="url(#goldIntro)" />
                <path d="M60 36 C78 18, 98 24, 88 39 C81 48, 68 40, 60 36 Z" fill="url(#goldIntro)" />
                <rect x="18" y="37" width="84" height="16" rx="3" fill="#7B1D2A" stroke="#F5C76B" strokeWidth="1.6" />
                <rect x="24" y="53" width="72" height="50" rx="4" fill="#5A1420" stroke="#D6AD64" strokeWidth="1.5" />
                <rect x="54" y="37" width="12" height="66" fill="url(#goldIntro)" />
                <rect x="24" y="72" width="72" height="9" fill="url(#goldIntro)" opacity="0.85" />
                <circle cx="60" cy="37" r="5" fill="#FFF2CA" />
                <defs>
                  <linearGradient id="goldIntro" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFF0C4" />
                    <stop offset="0.5" stopColor="#F5C76B" />
                    <stop offset="1" stopColor="#B88732" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <h1 className="intro-title text-safe-shadow font-serif text-[clamp(1.75rem,5vw,3.1rem)] font-medium leading-[1.15] tracking-tight text-[#F8FAFC]">
              Something Magical Is Waiting...
            </h1>
            <p className="intro-subtitle text-gold-shadow mt-3.5 text-[clamp(0.75rem,1.4vw,0.875rem)] font-medium tracking-[0.16em] text-[#FFE5A0] uppercase">
              Unwrap the magic of Christmas.
            </p>

            <div aria-hidden="true" className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-white/15">
              <div className="intro-progress h-full w-full origin-left bg-gradient-to-r from-[#D6AD64] via-[#FFE6A6] to-[#F5C76B]" />
            </div>

            <button
              type="button"
              onClick={() => {
                if (!completedRef.current) {
                  completedRef.current = true;
                  onComplete();
                }
              }}
              className="mt-9 min-h-[42px] cursor-pointer rounded-full border border-white/25 bg-[#0A1020]/88 px-5 py-2 text-xs font-medium tracking-[0.14em] text-[#F1F5F9] uppercase backdrop-blur-md transition-all hover:border-[#F5C76B] hover:text-[#FFE9B3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
            >
              Skip Intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
