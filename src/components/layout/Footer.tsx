"use client";

import { ArrowUp, Gift } from "lucide-react";
import { scrollToSection } from "@/lib/utils";

export function Footer({ onNavClick }: { onNavClick?: () => void }) {
  const jump = (id: string) => {
    onNavClick?.();
    scrollToSection(id);
  };

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#04060D] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
          <Gift className="h-4 w-4 text-[#F5C76B]" aria-hidden="true" />
          <span className="font-serif text-base text-[#F8FAFC]">
            Mystery Christmas Gift
          </span>
        </div>

        <p className="text-center text-sm text-[#A9B2C3]">
          Made with Christmas Magic <span aria-label="heart">❤️</span>
        </p>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => jump("collection")}
            className="cursor-pointer text-xs uppercase tracking-[0.1em] text-[#A9B2C3] transition-colors hover:text-[#F5C76B]"
          >
            Gifts
          </button>
          <button
            type="button"
            onClick={() => jump("wishes")}
            className="cursor-pointer text-xs uppercase tracking-[0.1em] text-[#A9B2C3] transition-colors hover:text-[#F5C76B]"
          >
            Wishes
          </button>
          <button
            type="button"
            onClick={() => jump("hero")}
            aria-label="Scroll back to top"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F5C76B]/30 bg-white/[0.04] text-[#F5C76B] transition-all hover:border-[#F5C76B] hover:bg-[#F5C76B]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
