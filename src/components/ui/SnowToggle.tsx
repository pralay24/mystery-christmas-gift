"use client";

import { Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

interface SnowToggleProps {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
}

export function SnowToggle({ enabled, onToggle, className }: SnowToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? "Turn off snowfall effect" : "Turn on snowfall effect"}
      aria-pressed={enabled}
      title={enabled ? "Snow On" : "Snow Off"}
      className={cn(
        "group relative inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] cursor-pointer sm:px-3.5",
        enabled
          ? "border-[#A7F3D0]/55 bg-[#0E2B23]/88 text-[#ECFDF5] shadow-[0_0_20px_rgba(110,231,183,0.18)]"
          : "border-[#F5C76B]/22 bg-[#0B1E17]/84 text-[#F5F0E6] hover:border-[#A7F3D0]/50 hover:text-[#ECFDF5]",
        className
      )}
    >
      <Snowflake
        className={cn(
          "h-3.5 w-3.5 shrink-0 transition-colors",
          enabled ? "text-[#BAE6FD]" : "text-[#CBD5E1]"
        )}
        aria-hidden="true"
      />
      <span className="hidden xl:inline whitespace-nowrap">
        {enabled ? "Snow On" : "Snow Off"}
      </span>
    </button>
  );
}
