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
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium tracking-[0.02em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050810] disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-b from-[#F9D989] via-[#E5B85B] to-[#C8963E] text-[#170E03] shadow-[0_10px_30px_rgba(245,199,107,0.28),inset_0_1px_0_rgba(255,255,255,0.55)] hover:shadow-[0_14px_40px_rgba(245,199,107,0.42),inset_0_1px_0_rgba(255,255,255,0.7)] hover:brightness-105",
    secondary:
      "border border-white/18 bg-white/[0.06] text-[#F8FAFC] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:border-[#F5C76B]/55 hover:bg-white/[0.11] hover:text-[#FFF3D4]",
    ghost:
      "text-[#CBD5E1] hover:bg-white/[0.07] hover:text-[#F5C76B]",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-7 py-3.5 text-sm sm:text-[15px]",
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
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
