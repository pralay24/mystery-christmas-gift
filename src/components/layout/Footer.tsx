"use client";

import { ArrowUp, Gift } from "lucide-react";
import { scrollToSection } from "@/lib/utils";

export function Footer({ onNavClick }: { onNavClick?: () => void }) {
  const jump = (id: string) => {
    onNavClick?.();
    scrollToSection(id);
  };

  return (
    <footer className="relative z-10 border-t border-[#F5C76B]/22 bg-gradient-to-b from-[#071510] to-[#040B08] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2.5 text-sm text-[#EDE6D8]">
          <Gift className="h-4 w-4 text-[#FFE094]" aria-hidden="true" />
          <span className="font-serif text-base text-[#FDFBF7]">
            Mystery Christmas Gift
          </span>
        </div>

        <p className="text-center text-sm text-[#DFD8CA]">
          Made with Christmas Magic <span aria-label="heart">❤️</span>
        </p>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => jump("collection")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#DFD8CA] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Gifts
          </button>
          <button
            type="button"
            onClick={() => jump("wishes")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#DFD8CA] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Wishes
          </button>
          <button
            type="button"
            onClick={() => jump("countdown")}
            className="min-h-[36px] cursor-pointer rounded-full px-2 text-xs font-medium uppercase tracking-[0.1em] text-[#DFD8CA] transition-colors hover:text-[#FFE094] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            Countdown
          </button>
          <button
            type="button"
            onClick={() => jump("hero")}
            aria-label="Scroll back to top"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/50 bg-gradient-to-br from-[#7A1622] to-[#3E0A11] text-[#FFE29A] transition-all hover:border-[#F5C76B] hover:brightness-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
