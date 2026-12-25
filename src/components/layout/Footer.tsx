"use client";

import { ArrowUp, Gift } from "lucide-react";
import { scrollToSection } from "@/lib/utils";

export function Footer({ onNavClick }: { onNavClick?: () => void }) {
  const jump = (id: string) => {
    onNavClick?.();
    scrollToSection(id);
  };

  return (
    <footer className="relative z-10 border-t border-white/12 bg-[#04060D] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2.5 text-sm text-[#E2E8F0]">
          <Gift className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
          <span className="font-serif text-base text-[#F8FAFC]">
            Mystery Christmas Gift
          </span>
        </div>

        <p className="text-center text-sm text-[#CBD5E1]">
          Made with Christmas Magic <span aria-label="heart">❤️</span>
        </p>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => jump("collection")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#CBD5E1] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Gifts
          </button>
          <button
            type="button"
            onClick={() => jump("wishes")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#CBD5E1] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Wishes
          </button>
          <button
            type="button"
            onClick={() => jump("countdown")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#CBD5E1] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Countdown
          </button>
          <button
            type="button"
            onClick={() => jump("hero")}
            aria-label="Scroll back to top"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/45 bg-[#0C1324] text-[#FFE094] transition-all hover:border-[#F5C76B] hover:bg-[#F5C76B]/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
