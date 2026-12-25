"use client";

import { motion } from "framer-motion";
import { Sparkles, Snowflake } from "lucide-react";
import { useCountdown } from "@/hooks/useCountdown";
import { pad2 } from "@/lib/utils";
import { fadeUpVariant } from "@/lib/animations";

interface TimeTileProps {
  label: string;
  value: string;
  compact?: boolean;
}

function TimeTile({ label, value, compact = false }: TimeTileProps) {
  return (
    <div
      className={
        compact
          ? "flex flex-col items-center rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3.5 backdrop-blur-md"
          : "flex flex-col items-center rounded-3xl border border-[#F5C76B]/28 bg-white/[0.045] px-5 py-7 shadow-[0_18px_46px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,244,214,0.14)] backdrop-blur-xl sm:py-9"
      }
    >
      <span
        className={
          compact
            ? "font-serif text-2xl font-medium tabular-nums text-[#F8FAFC] sm:text-3xl"
            : "font-serif text-4xl font-medium tabular-nums text-[#F8FAFC] sm:text-6xl"
        }
      >
        {value}
      </span>
      <span
        className={
          compact
            ? "mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#D6AD64]"
            : "mt-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#D6AD64]"
        }
      >
        {label}
      </span>
    </div>
  );
}

export function Countdown() {
  const state = useCountdown();

  const displayValues = state.ready
    ? state.isChristmasSeason
      ? [
          { label: "Days", value: pad2(state.nextYearDays) },
          { label: "Hours", value: pad2(state.nextYearHours) },
          { label: "Minutes", value: pad2(state.nextYearMinutes) },
          { label: "Seconds", value: pad2(state.nextYearSeconds) },
        ]
      : [
          { label: "Days", value: pad2(state.days) },
          { label: "Hours", value: pad2(state.hours) },
          { label: "Minutes", value: pad2(state.minutes) },
          { label: "Seconds", value: pad2(state.seconds) },
        ]
    : [
        { label: "Days", value: "--" },
        { label: "Hours", value: "--" },
        { label: "Minutes", value: "--" },
        { label: "Seconds", value: "--" },
      ];

  return (
    <section
      id="countdown"
      className="relative overflow-hidden border-t border-white/[0.06] bg-gradient-to-b from-[#060A15] via-[#0B1122] to-[#050810] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,199,107,0.11),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C76B]/30 bg-[#F5C76B]/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFE8B0]">
            {state.ready && state.isChristmasSeason ? (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {state.isChristmasDay ? "Merry Christmas Day" : "Season of Joy"}
              </>
            ) : (
              <>
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                Counting Down To December 25
              </>
            )}
          </div>

          {state.ready && state.isChristmasSeason ? (
            <>
              <h2 className="mt-5 font-serif text-4xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
                Christmas magic{" "}
                <span className="bg-gradient-to-r from-[#FFF0C2] via-[#F5C76B] to-[#D6AD64] bg-clip-text text-transparent">
                  never ends.
                </span>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                Keep the glow close tonight — laughter shared around warm lights
                stays bright long after the calendar turns.
              </p>

              <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.2em] text-[#A9B2C3]">
                Until Christmas {state.targetYear}
              </p>
              <div
                className="mx-auto mt-4 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
                aria-label="Countdown until next Christmas"
              >
                {displayValues.map((item) => (
                  <TimeTile
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    compact
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-5 font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
                Until Christmas Eve Falls Silent
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#A9B2C3] sm:text-base">
                Every second brings us closer to candlelight, falling snow, and
                unwrapping what matters most.
              </p>

              <div
                className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5"
                aria-label="Live countdown to December 25"
              >
                {displayValues.map((item) => (
                  <TimeTile
                    key={item.label}
                    label={item.label}
                    value={item.value}
                  />
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
