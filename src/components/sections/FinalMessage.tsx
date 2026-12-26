"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useInViewport, useIsMobile } from "@/hooks/useMediaQuery";
import { isWebGLAvailable, scrollToSection } from "@/lib/utils";
import { fadeUpVariant } from "@/lib/animations";

const ChristmasTreeScene = dynamic(
  () =>
    import("@/components/three/ChristmasTree3D").then(
      (m) => m.ChristmasTreeScene
    ),
  { ssr: false }
);

function FallbackTree() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.22),rgba(18,59,50,0.32)_52%,transparent_76%)] blur-2xl"
      />
      <svg
        viewBox="0 0 220 280"
        className="relative h-72 w-56 drop-shadow-[0_0_32px_rgba(245,199,107,0.28)]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M110 18 L116 32 L131 33 L119 42 L123 57 L110 48 L97 57 L101 42 L89 33 L104 32 Z"
          fill="#F5C76B"
        />
        <polygon points="110,48 64,116 156,116" fill="#124236" />
        <polygon points="110,88 46,176 174,176" fill="#0F382F" />
        <polygon points="110,132 28,236 192,236" fill="#124236" />
        <rect x="96" y="236" width="28" height="28" rx="3" fill="#2D1B12" />
        <circle cx="92" cy="108" r="5" fill="#F5C76B" />
        <circle cx="132" cy="136" r="5" fill="#C62828" />
        <circle cx="80" cy="166" r="5" fill="#F8FAFC" />
        <circle cx="144" cy="202" r="5" fill="#F5C76B" />
        <circle cx="72" cy="216" r="5" fill="#C62828" />
        <circle cx="110" cy="192" r="4" fill="#FFE8A6" />
      </svg>
    </div>
  );
}

export function FinalMessage({ onBackToTop }: { onBackToTop?: () => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInViewport(sectionRef, "260px");
  const isMobile = useIsMobile();
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#F5C76B]/18 bg-gradient-to-b from-[#06120D] via-[#0B2219] to-[#071510] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.16),rgba(168,28,38,0.18)_45%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:gap-12 sm:px-8 lg:grid-cols-12">
        {/* Glowing 3D Christmas Tree in its own clean layout column */}
        <div className="relative h-[360px] w-full sm:h-[460px] lg:col-span-6 lg:h-[520px]">
          {inView && webglOk ? (
            <ChristmasTreeScene isMobile={isMobile} />
          ) : (
            <FallbackTree />
          )}
        </div>

        {/* Dedicated Foreground Text Layer */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="relative z-10 text-center lg:col-span-6 lg:text-left"
        >
          <p className="text-gold-shadow inline-flex items-center gap-2 font-script text-[clamp(1.85rem,3.6vw,2.5rem)] leading-tight text-[#FFE29A]">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            With Love & Light
          </p>

          <h2 className="text-safe-shadow mt-3 font-serif text-[clamp(2.1rem,4.8vw,3.4rem)] font-medium leading-[1.1] tracking-tight text-[#F8FAFC]">
            May Your Christmas Be Filled With{" "}
            <span className="text-[#FFE094]">Magic.</span>
          </h2>

          <p className="text-safe-shadow mx-auto mt-5 max-w-lg text-[clamp(0.96rem,1.5vw,1.08rem)] leading-relaxed text-[#E2E8F0] lg:mx-0">
            Sometimes the best gifts aren&apos;t wrapped in boxes. They&apos;re
            wrapped in love, happiness, and unforgettable memories.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                onBackToTop?.();
                scrollToSection("hero");
              }}
            >
              <ArrowUp className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
              Back To Top
            </Button>

            <Button
              variant="ghost"
              size="lg"
              onClick={() => scrollToSection("collection")}
            >
              Revisit The Gifts
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
