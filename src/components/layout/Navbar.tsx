"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Menu, X } from "lucide-react";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { cn, scrollToSection } from "@/lib/utils";

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  openedCount: number;
  totalGifts: number;
  onNavClick?: () => void;
}

const NAV_ITEMS = [
  { label: "Gifts", target: "collection" },
  { label: "Wish Wall", target: "wishes" },
  { label: "Countdown", target: "countdown" },
  { label: "Magic", target: "finale" },
];

export function Navbar({
  soundEnabled,
  onToggleSound,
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
        "fixed top-0 left-0 right-0 z-40 transition-all duration-500",
        scrolled
          ? "border-b border-white/[0.08] bg-[#060A15]/78 py-3 backdrop-blur-xl"
          : "bg-transparent py-5"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLink("hero");
          }}
          className="group inline-flex shrink-0 items-center gap-2.5 text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] rounded-full pr-2"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/12 text-[#F5C76B] transition-all group-hover:bg-[#F5C76B]/22 group-hover:shadow-[0_0_20px_rgba(245,199,107,0.3)]">
            <Gift className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-base font-medium tracking-tight sm:text-lg whitespace-nowrap">
            Mystery <span className="text-[#F5C76B]">Gift</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1.5 backdrop-blur-md">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleLink(item.target)}
              className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium tracking-[0.06em] text-[#CBD5E1] uppercase transition-colors hover:bg-white/[0.08] hover:text-[#F5C76B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] tracking-[0.08em] text-[#CBD5E1] uppercase">
            <span className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: totalGifts }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-1.5 rotate-45 transition-colors duration-300",
                    i < openedCount ? "bg-[#F5C76B] shadow-[0_0_8px_#F5C76B]" : "bg-white/20"
                  )}
                />
              ))}
            </span>
            <span className="whitespace-nowrap">
              {openedCount}/{totalGifts} unwrapped
            </span>
          </div>

          <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#F8FAFC] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            aria-label="Mobile navigation"
            className="mx-4 mt-3 overflow-hidden rounded-2xl border border-[#F5C76B]/25 bg-[#080E1E]/95 p-3 shadow-2xl backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleLink(item.target)}
                  className="w-full cursor-pointer rounded-xl px-4 py-3 text-left text-sm font-medium text-[#E2E8F0] transition-colors hover:bg-white/[0.07] hover:text-[#F5C76B]"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-2 border-t border-white/10 px-4 pt-3 pb-1 text-xs text-[#A9B2C3]">
              {openedCount} of {totalGifts} mystery gifts unwrapped
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
