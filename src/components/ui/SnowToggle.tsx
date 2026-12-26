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
          ? "border-[#BAE6FD]/55 bg-[#0A192F]/86 text-[#E0F2FE] shadow-[0_0_20px_rgba(186,230,253,0.18)]"
          : "border-white/22 bg-[#060B18]/82 text-[#F1F5F9] hover:border-[#BAE6FD]/45 hover:text-[#E0F2FE]",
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
