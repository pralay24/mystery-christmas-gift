"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Gift, Sparkles, Stars } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { fadeUpVariant } from "@/lib/animations";
import { scrollToSection } from "@/lib/utils";

interface SantaMessageProps {
  onActionClick?: () => void;
}

export function SantaMessage({ onActionClick }: SantaMessageProps) {
  const jump = (target: string) => {
    onActionClick?.();
    scrollToSection(target);
  };

  return (
    <section
      id="santa"
      className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#060A15] via-[#090F20] to-[#060A15] py-20 sm:py-28"
    >
      {/* Subtle warm golden + crimson ambient backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[520px] w-[520px] -translate-x-1/4 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.14),rgba(158,30,36,0.12)_48%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:gap-14 sm:px-8 lg:grid-cols-12">
        {/* 3D Santa Portrait Card */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-[36px] bg-[radial-gradient(circle_at_50%_55%,rgba(245,199,107,0.22),transparent_68%)] blur-2xl"
          />

          <div className="group relative overflow-hidden rounded-[28px] border border-[#F5C76B]/40 bg-[#070D1B] shadow-[0_32px_90px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,244,214,0.18)]">
            <div className="relative aspect-square w-full overflow-hidden">
              <Image
                src="/images/santa-3d.jpg"
                alt="3D render of Santa Claus holding a glowing red and gold mystery Christmas gift box"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                priority={false}
              />
              {/* Soft edge vignette blending seamlessly into the midnight canvas */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050810]/78 via-transparent to-[#050810]/16"
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#F5C76B]/22 bg-[#060A16]/94 px-5 py-3.5 backdrop-blur-md">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFE5A0]">
                <Sparkles className="h-3.5 w-3.5 text-[#F5C76B]" aria-hidden="true" />
                From Santa&apos;s Workshop
              </span>
              <span className="text-xs font-medium text-[#CBD5E1]">
                3D Keepsake Edition
              </span>
            </div>
          </div>
        </motion.div>

        {/* Dedicated Foreground Editorial Copy */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="relative z-10 text-center lg:col-span-7 lg:text-left"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.85rem,3.6vw,2.6rem)] leading-tight text-[#FFE29A]">
            A Special Note From Santa
          </p>

          <h2 className="text-safe-shadow mt-2 font-serif text-[clamp(2rem,4.6vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#F8FAFC]">
            Every Gift Carries A Little Piece Of{" "}
            <span className="text-[#FFE094]">Warmth.</span>
          </h2>

          <p className="text-safe-shadow mx-auto mt-5 max-w-xl text-[clamp(0.96rem,1.5vw,1.08rem)] leading-relaxed text-[#E2E8F0] lg:mx-0">
            The best presents are never just ribbon and paper — they are the
            kind thoughts, quiet laughter, and wishes we leave behind for the
            people we care about.
          </p>

          <p className="mx-auto mt-3.5 max-w-xl text-[clamp(0.92rem,1.4vw,1rem)] leading-relaxed text-[#CBD5E1] lg:mx-0">
            Before the snow settles tonight, leave your own note on the shared
            Christmas Wish Wall below — everyone who visits this page can read
            it and send a heart your way.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button variant="primary" size="lg" onClick={() => jump("wishes")}>
              <Stars className="h-4 w-4" aria-hidden="true" />
              Hang Your Wish
            </Button>

            <Button variant="secondary" size="lg" onClick={() => jump("collection")}>
              <Gift className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
              Open More Gifts
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
