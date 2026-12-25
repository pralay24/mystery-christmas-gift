"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ChevronDown, Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FallbackHeroGift } from "@/components/gifts/GiftOpeningAnimation";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { LUXE_EASE } from "@/lib/animations";
import { scrollToSection } from "@/lib/utils";

const HeroSceneCanvas = dynamic(
  () =>
    import("@/components/three/ChristmasScene").then((m) => m.HeroSceneCanvas),
  { ssr: false, loading: () => <FallbackHeroGift /> }
);

interface HeroProps {
  ready: boolean;
  onDiscoverClick: () => void;
  onMagicClick: () => void;
}

export function Hero({ ready, onDiscoverClick, onMagicClick }: HeroProps) {
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const [heroBurst, setHeroBurst] = useState(0);

  const handleExploreMagic = () => {
    setHeroBurst((n) => n + 1);
    onMagicClick();
    scrollToSection("wishes");
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#050810]"
    >
      {/* Layered winter night sky background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_72%_46%,rgba(245,199,107,0.16),rgba(104,27,43,0.14)_36%,rgba(8,13,26,0.96)_76%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_18%,rgba(18,59,50,0.22),transparent_42%)]"
      />

      {/* Full-screen 3D Canvas layer */}
      <div className="absolute inset-0 z-0">
        <HeroSceneCanvas
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          heroBurst={heroBurst}
          fallback={<FallbackHeroGift />}
        />
      </div>

      {/* Subtle legibility gradient scrim on left side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#050810]/88 via-[#050810]/48 to-transparent max-md:bg-gradient-to-t max-md:from-[#050810]/94 max-md:via-[#050810]/45 max-md:to-[#050810]/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-[#050810] to-transparent"
      />

      {/* Foreground Hero Copy */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-end px-5 pt-28 pb-20 sm:px-8 md:justify-center md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.9, delay: 0.08, ease: LUXE_EASE }}
          className="max-w-xl"
        >
          <p className="font-script text-3xl text-[#F5C76B] sm:text-4xl">
            Season of Wonder
          </p>

          <h1 className="mt-2 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
            Christmas Is Better When It&apos;s A{" "}
            <span className="bg-gradient-to-r from-[#FFF0C2] via-[#F5C76B] to-[#D6AD64] bg-clip-text text-transparent">
              Surprise.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#CBD5E1] sm:text-[17px]">
            Every box holds a little magic. Choose your gift and discover
            what&apos;s waiting inside.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                onDiscoverClick();
                scrollToSection("collection");
              }}
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              Discover Your Gift
            </Button>

            <Button variant="secondary" size="lg" onClick={handleExploreMagic}>
              <Sparkles className="h-4 w-4 text-[#F5C76B]" aria-hidden="true" />
              Explore The Magic
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollToSection("collection")}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 0.8 } : { opacity: 0 }}
        transition={{ delay: 0.7, duration: 0.8 }}
        aria-label="Scroll to mystery gifts"
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#CBD5E1] transition-colors hover:text-[#F5C76B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] rounded-full px-3 py-1"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-[#F5C76B]" aria-hidden="true" />
      </motion.button>
    </section>
  );
}
