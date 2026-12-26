"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Menu, X } from "lucide-react";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { SnowToggle } from "@/components/ui/SnowToggle";
import { cn, scrollToSection } from "@/lib/utils";

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  openedCount: number;
  totalGifts: number;
  onNavClick?: () => void;
}

const NAV_ITEMS = [
  { label: "Gifts", target: "collection" },
  { label: "Santa", target: "santa" },
  { label: "Wish Wall", target: "wishes" },
  { label: "Countdown", target: "countdown" },
  { label: "Magic", target: "finale" },
];

export function Navbar({
  soundEnabled,
  onToggleSound,
  snowEnabled,
  onToggleSnow,
  openedCount,
  totalGifts,
  onNavClick,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLink = (target: string) => {
    onNavClick?.();
    setMobileOpen(false);
    scrollToSection(target);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-400",
        scrolled
          ? "border-b border-[#F5C76B]/22 bg-[#071510]/94 py-3 shadow-[0_10px_36px_rgba(0,0,0,0.52)] backdrop-blur-xl"
          : "bg-gradient-to-b from-[#071510]/88 via-[#071510]/45 to-transparent py-4 sm:py-5"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        {/* Brand */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLink("hero");
          }}
          className="text-safe-shadow group inline-flex shrink-0 items-center gap-2.5 rounded-full pr-2 text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5C76B]/65 bg-gradient-to-br from-[#8B1A24] to-[#4A0D16] text-[#FFE29A] shadow-[0_0_18px_rgba(198,40,40,0.3)] transition-all group-hover:brightness-110 group-hover:shadow-[0_0_24px_rgba(245,199,107,0.35)]">
            <Gift className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-base font-medium tracking-tight sm:text-lg whitespace-nowrap">
            Mystery <span className="text-[#FFE094]">Gift</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-[#F5C76B]/24 bg-[#0B1E17]/84 px-2 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.42)] backdrop-blur-xl"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleLink(item.target)}
              className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium tracking-[0.06em] text-[#F5F0E6] uppercase transition-colors hover:bg-[#9E1C28]/45 hover:text-[#FFE9B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-[#F5C76B]/22 bg-[#0B1E17]/84 px-3.5 py-2 text-[11px] font-medium tracking-[0.08em] text-[#EDE6D8] uppercase backdrop-blur-xl">
            <span className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: totalGifts }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-1.5 rotate-45 transition-colors duration-300",
                    i < openedCount
                      ? "bg-[#F5C76B] shadow-[0_0_8px_#F5C76B]"
                      : "bg-white/30"
                  )}
                />
              ))}
            </span>
            <span className="whitespace-nowrap">
              {openedCount}/{totalGifts} unwrapped
            </span>
          </div>

          <SnowToggle enabled={snowEnabled} onToggle={onToggleSnow} />
          <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/30 bg-[#0B1E17]/86 text-[#FDFBF7] backdrop-blur-md md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
            className="mx-4 mt-3 overflow-hidden rounded-2xl border border-[#F5C76B]/38 bg-[#081913]/98 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.78)] backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleLink(item.target)}
                  className="w-full min-h-[44px] cursor-pointer rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#F5F0E6] transition-colors hover:bg-[#9E1C28]/40 hover:text-[#FFE9B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-2 border-t border-white/12 px-4 pt-3 pb-1 text-xs font-medium text-[#DFD8CA]">
              {openedCount} of {totalGifts} mystery gifts unwrapped
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
