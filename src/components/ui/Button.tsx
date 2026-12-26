"use client";

import React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium tracking-[0.02em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06110D] disabled:pointer-events-none disabled:opacity-60 cursor-pointer active:scale-[0.98]";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-b from-[#FFE094] via-[#E5B85B] to-[#C8963E] text-[#140C02] shadow-[0_10px_30px_rgba(245,199,107,0.3),inset_0_1px_0_rgba(255,255,255,0.65)] hover:shadow-[0_14px_40px_rgba(245,199,107,0.46),inset_0_1px_0_rgba(255,255,255,0.78)] hover:brightness-105",
    secondary:
      "border border-[#F5C76B]/38 bg-gradient-to-b from-[#6B1520]/82 to-[#3F0B12]/88 text-[#FFF8EB] backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,228,176,0.16)] hover:border-[#F5C76B]/75 hover:from-[#8A1A28]/92 hover:to-[#540E18]/94 hover:text-[#FFF3D4]",
    ghost:
      "border border-[#F5C76B]/22 bg-[#0D231B]/72 text-[#EFEAE0] hover:border-[#F5C76B]/55 hover:bg-[#143528]/85 hover:text-[#FFE9B8]",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-[38px] px-4 py-2 text-xs",
    md: "min-h-[44px] px-6 py-2.5 text-sm",
    lg: "min-h-[48px] px-7 py-3 text-sm sm:text-[15px]",
  };

  return (
    <button
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {variant === "primary" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2 text-center">
        {children}
      </span>
    </button>
  );
}
