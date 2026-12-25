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
    delay: i * 0.05,
  };
});

const INTRO_SNOW = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: (i % 3) + 2,
  duration: 4.5 + (i % 5) * 0.9,
  delay: (i % 7) * 0.28,
}));

const INTRO_GOLD = Array.from({ length: 18 }, (_, i) => ({
  left: `${12 + ((i * 43) % 76)}%`,
  top: `${20 + ((i * 29) % 58)}%`,
  size: i % 4 === 0 ? 5 : 3,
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

    if (reducedMotion) {
      const id = window.setTimeout(finish, 900);
      return () => window.clearTimeout(id);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });

      // 1 -> 2: Golden particles emerge
      tl.fromTo(
        ".intro-gold-dot",
        { opacity: 0, scale: 0 },
        {
          opacity: 0.9,
          scale: 1,
          duration: 0.75,
          stagger: { amount: 0.45, from: "center" },
          ease: "power2.out",
        }
      )
        // 3: Snowflakes gently begin falling
        .fromTo(
          ".intro-snow-layer",
          { opacity: 0 },
          { opacity: 1, duration: 0.55, ease: "power1.out" },
          "-=0.4"
        )
        // 4: Christmas lights illuminate sequentially
        .fromTo(
          ".intro-bulb",
          { opacity: 0.1, scale: 0.6 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            stagger: 0.055,
            ease: "back.out(2)",
          },
          "-=0.3"
        )
        // 5: Glowing centerpiece gift materializes
        .fromTo(
          ".intro-gift",
          { opacity: 0, scale: 0.72, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.5"
        )
        // 6: Title & subtitle reveal
        .fromTo(
          ".intro-title",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          "-=0.25"
        )
        .fromTo(
          ".intro-subtitle",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
          "-=0.4"
        )
        // Progress line fills before fading into Hero
        .fromTo(
          ".intro-progress",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.05, ease: "power1.inOut" },
          "-=0.55"
        )
        .to({}, { duration: 0.25 });
    }, containerRef);

    return () => ctx.revert();
  }, [visible, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#050810]"
          aria-label="Opening Mystery Christmas Gift"
          role="dialog"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(245,199,107,0.14),rgba(104,27,43,0.12)_35%,rgba(5,8,16,0.98)_72%)]"
          />

          {/* Christmas fairy lights garland */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-32"
          >
            <svg
              viewBox="0 0 1200 130"
              className="h-full w-full opacity-40"
              preserveAspectRatio="none"
            >
              <path
                d="M 0 16 Q 600 112 1200 16"
                fill="none"
                stroke="rgba(214,173,100,0.4)"
                strokeWidth="1.2"
              />
            </svg>
            {LIGHT_POSITIONS.map((b, idx) => (
              <span
                key={idx}
                style={{ left: b.left, top: b.top }}
                className="intro-bulb absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE8AC] shadow-[0_0_16px_5px_rgba(245,199,107,0.68)]"
              />
            ))}
          </div>

          {/* Snowflakes layer */}
          <div
            aria-hidden="true"
            className="intro-snow-layer pointer-events-none absolute inset-0"
          >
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
                  className="intro-snow-flake absolute -top-4 rounded-full bg-white/75 blur-[0.4px]"
                />
              ))}
          </div>

          {/* Golden particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {INTRO_GOLD.map((dot, idx) => (
              <span
                key={idx}
                style={{
                  left: dot.left,
                  top: dot.top,
                  width: dot.size,
                  height: dot.size,
                }}
                className="intro-gold-dot absolute rounded-full bg-[#F5C76B] shadow-[0_0_12px_2px_rgba(245,199,107,0.65)]"
              />
            ))}
          </div>

          {/* Centerpiece glowing gift silhouette */}
          <div className="intro-gift relative mb-8 flex h-28 w-28 items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#F5C76B]/22 blur-2xl"
            />
            <svg
              viewBox="0 0 120 120"
              className="relative h-24 w-24 drop-shadow-[0_0_24px_rgba(245,199,107,0.5)]"
              fill="none"
              aria-hidden="true"
            >
              {/* Bow */}
              <path
                d="M60 36 C42 18, 22 24, 32 39 C39 48, 52 40, 60 36 Z"
                fill="url(#goldIntro)"
              />
              <path
                d="M60 36 C78 18, 98 24, 88 39 C81 48, 68 40, 60 36 Z"
                fill="url(#goldIntro)"
              />
              {/* Lid */}
              <rect
                x="18"
                y="37"
                width="84"
                height="16"
                rx="3"
                fill="#7B1D2A"
                stroke="#F5C76B"
                strokeWidth="1.6"
              />
              {/* Box */}
              <rect
                x="24"
                y="53"
                width="72"
                height="50"
                rx="4"
                fill="#5A1420"
                stroke="#D6AD64"
                strokeWidth="1.5"
              />
              {/* Vertical & horizontal ribbon */}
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

          <h1 className="intro-title px-6 text-center font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
            Something Magical Is Waiting...
          </h1>
          <p className="intro-subtitle mt-4 px-6 text-center text-sm tracking-[0.14em] text-[#D6AD64] uppercase sm:text-[13px]">
            Unwrap the magic of Christmas.
          </p>

          <div
            aria-hidden="true"
            className="mt-8 h-[1.5px] w-44 overflow-hidden rounded-full bg-white/10"
          >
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
            className="absolute right-6 bottom-6 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#CBD5E1] uppercase backdrop-blur-md transition-all hover:border-[#F5C76B]/55 hover:text-[#FFE9B3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
