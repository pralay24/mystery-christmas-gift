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
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#06110D]"
    >
      {/* Layered evergreen pine & warm cranberry Christmas sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_62%_at_72%_46%,rgba(245,199,107,0.2),rgba(155,28,36,0.24)_38%,rgba(8,26,19,0.96)_76%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_20%,rgba(22,82,62,0.34),transparent_44%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(198,40,40,0.18),transparent_36%)]"
      />

      {/* Full-screen 3D Canvas layer (behind UI text, keeps pointer parallax active) */}
      <div className="absolute inset-0 z-0">
        <HeroSceneCanvas
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          heroBurst={heroBurst}
          fallback={<FallbackHeroGift />}
        />
      </div>

      {/* Strong legibility gradient scrims so text always reads crisply over snow & lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#06110D]/95 via-[#081A13]/68 to-[#06110D]/10 max-md:bg-gradient-to-t max-md:from-[#06110D]/98 max-md:via-[#081A13]/68 max-md:to-[#06110D]/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-36 bg-gradient-to-t from-[#06110D] to-transparent"
      />

      {/* Spacer keeping copy balanced under the fixed Navbar */}
      <div className="h-20 shrink-0" aria-hidden="true" />

      {/* Dedicated Foreground Hero Copy Layer */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 py-8 sm:px-8 md:justify-center md:py-16">
        <motion.div
          initial={{ y: 16 }}
          animate={ready ? { y: 0 } : { y: 16 }}
          transition={{ duration: 0.75, ease: LUXE_EASE }}
          className="max-w-xl"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.85rem,3.6vw,2.5rem)] leading-tight text-[#FFE29A]">
            Season of Wonder
          </p>

          <h1 className="text-safe-shadow mt-2 font-serif text-[clamp(2.25rem,5.2vw,4rem)] font-medium leading-[1.08] tracking-tight text-[#F8FAFC]">
            Christmas Is Better When It&apos;s A{" "}
            <span className="text-[#FFE094]">Surprise.</span>
          </h1>

          <p className="text-safe-shadow mt-5 max-w-md text-[clamp(0.95rem,1.4vw,1.08rem)] leading-relaxed text-[#E2E8F0]">
            Every box holds a little magic. Choose your gift and discover
            what&apos;s waiting inside.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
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
              <Sparkles className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
              Explore The Magic
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Scroll cue in normal flex flow — NEVER overlaps CTA buttons */}
      <div className="relative z-10 flex w-full justify-center pb-6 pt-2">
        <button
          type="button"
          onClick={() => scrollToSection("collection")}
          aria-label="Scroll to mystery gifts"
          className="inline-flex cursor-pointer flex-col items-center gap-1 rounded-full border border-[#F5C76B]/24 bg-[#081913]/78 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#EFEAE0] backdrop-blur-md transition-colors hover:border-[#F5C76B]/60 hover:text-[#FFE5A0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
