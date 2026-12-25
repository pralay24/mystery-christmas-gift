"use client";

import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
}

export function SoundToggle({ enabled, onToggle, className }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={enabled ? "Mute Christmas ambience and sound effects" : "Enable Christmas ambience and sound effects"}
      aria-pressed={enabled}
      title={enabled ? "Sound On" : "Sound Off"}
      className={cn(
        "group relative inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] cursor-pointer",
        enabled
          ? "border-[#F5C76B]/55 bg-[#F5C76B]/12 text-[#FFE8B3] shadow-[0_0_20px_rgba(245,199,107,0.18)]"
          : "border-white/15 bg-white/[0.05] text-[#CBD5E1] hover:border-white/30 hover:text-white",
        className
      )}
    >
      {enabled ? (
        <Volume2 className="h-3.5 w-3.5 text-[#F5C76B]" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{enabled ? "Sound On" : "Sound Off"}</span>
      {enabled && (
        <span aria-hidden="true" className="ml-0.5 flex h-3 items-end gap-[2px]">
          <span className="h-2 w-[2px] animate-pulse rounded-full bg-[#F5C76B]" />
          <span className="h-3 w-[2px] animate-pulse rounded-full bg-[#F5C76B] [animation-delay:140ms]" />
          <span className="h-1.5 w-[2px] animate-pulse rounded-full bg-[#F5C76B] [animation-delay:280ms]" />
        </span>
      )}
    </button>
  );
}
