"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Download, Film, Gift, Image as ImageIcon, Sparkles, Stars } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { fadeUpVariant } from "@/lib/animations";
import { cn, scrollToSection } from "@/lib/utils";

interface SantaMessageProps {
  onActionClick?: () => void;
}

export function SantaMessage({ onActionClick }: SantaMessageProps) {
  const [viewMode, setViewMode] = useState<"video" | "portrait">("video");

  const jump = (target: string) => {
    onActionClick?.();
    scrollToSection(target);
  };

  return (
    <section
      id="santa"
      className="relative overflow-hidden border-t border-[#F5C76B]/18 bg-gradient-to-b from-[#07140F] via-[#260B11] to-[#07140F] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[540px] w-[540px] -translate-x-1/4 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.16),rgba(198,40,40,0.22)_46%,transparent_72%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-10 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(22,82,62,0.26),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.85rem,3.6vw,2.6rem)] leading-tight text-[#FFE29A]">
            A Special Note From Santa
          </p>
          <h2 className="text-safe-shadow mt-2 font-serif text-[clamp(2rem,4.6vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#F8FAFC]">
            Santa&apos;s Gift Delivery{" "}
            <span className="text-[#FFE094]">Film.</span>
          </h2>
          <p className="mt-4 text-[clamp(0.95rem,1.45vw,1.06rem)] leading-relaxed text-[#E2E8F0]">
            Watch Santa deliver the four glowing mystery gifts with falling snow
            and our holiday chime soundtrack — or view the full 3D keepsake
            portrait.
          </p>

          {/* Toggle tabs */}
          <div className="mt-6 inline-flex items-center gap-1 rounded-full border border-[#F5C76B]/28 bg-[#12080A]/86 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                onActionClick?.();
                setViewMode("video");
              }}
              aria-pressed={viewMode === "video"}
              className={cn(
                "inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]",
                viewMode === "video"
                  ? "bg-gradient-to-b from-[#FFE094] to-[#C8963E] text-[#140C02]"
                  : "text-[#E2E8F0] hover:text-[#FFE5A0]"
              )}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              Delivery Video
            </button>
            <button
              type="button"
              onClick={() => {
                onActionClick?.();
                setViewMode("portrait");
              }}
              aria-pressed={viewMode === "portrait"}
              className={cn(
                "inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]",
                viewMode === "portrait"
                  ? "bg-gradient-to-b from-[#FFE094] to-[#C8963E] text-[#140C02]"
                  : "text-[#E2E8F0] hover:text-[#FFE5A0]"
              )}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              3D Portrait
            </button>
          </div>
        </motion.div>

        {/* Media showcase */}
        <div className="mt-9 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="relative mx-auto w-full lg:col-span-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[36px] bg-[radial-gradient(circle_at_50%_55%,rgba(245,199,107,0.2),transparent_68%)] blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[26px] border border-[#F5C76B]/45 bg-[#120709] shadow-[0_32px_90px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,244,214,0.16)]">
              {viewMode === "video" ? (
                <div className="relative aspect-video w-full bg-[#090506]">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster="/images/santa-video-poster.jpg"
                    className="h-full w-full object-cover"
                    aria-label="Santa Claus distributing four mystery Christmas gifts video"
                  >
                    <source src="/videos/santa-gifts.mp4" type="video/mp4" />
                    Your browser does not support HTML5 video playback.
                  </video>
                </div>
              ) : (
                <div className="relative mx-auto aspect-square w-full max-w-[540px] overflow-hidden">
                  <Image
                    src="/images/santa-3d.jpg"
                    alt="3D render of Santa Claus holding a glowing red and gold mystery Christmas gift box"
                    fill
                    sizes="(max-width: 1024px) 100vw, 540px"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5C76B]/24 bg-[#18070B]/96 px-5 py-3.5 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.12em] text-[#FFE5A0]">
                  <Sparkles className="h-3.5 w-3.5 text-[#F5C76B]" aria-hidden="true" />
                  {viewMode === "video" ? "14.5s HD Video · With Music" : "From Santa's Workshop"}
                </span>
                <a
                  href="/videos/santa-gifts.mp4"
                  download="santa-mystery-gifts.mp4"
                  onClick={() => onActionClick?.()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/14 px-3.5 py-1 font-medium text-[#FFF0C2] transition-colors hover:bg-[#F5C76B]/26 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download MP4
                </a>
              </div>
            </div>
          </div>

          {/* Editorial copy column */}
          <div className="text-center lg:col-span-4 lg:text-left">
            <h3 className="text-safe-shadow font-serif text-[clamp(1.6rem,3.2vw,2.2rem)] font-medium leading-snug text-[#F8FAFC]">
              Every Gift Carries A Little Piece Of{" "}
              <span className="text-[#FFE094]">Warmth.</span>
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-[#E2E8F0]">
              The best presents are never just ribbon and paper — they are the
              kind thoughts, quiet laughter, and wishes we leave behind for the
              people we care about.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
              Share this video with someone special, or hang your own wish on
              the live shared Christmas Wish Wall below.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Button variant="primary" size="md" onClick={() => jump("wishes")}>
                <Stars className="h-4 w-4" aria-hidden="true" />
                Hang Your Wish
              </Button>
              <Button variant="secondary" size="md" onClick={() => jump("collection")}>
                <Gift className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
                Open Gifts
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
