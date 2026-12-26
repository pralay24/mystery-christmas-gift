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
          ? "flex flex-col items-center rounded-2xl border border-[#F5C76B]/34 bg-gradient-to-b from-[#2B0E14]/88 to-[#0B1E17]/92 px-3 py-4 backdrop-blur-md sm:px-4"
          : "flex flex-col items-center rounded-3xl border border-[#F5C76B]/42 bg-gradient-to-b from-[#2F0F16]/92 to-[#0B1E17]/95 px-4 py-6 shadow-[0_18px_46px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,244,214,0.18)] backdrop-blur-xl sm:px-5 sm:py-9"
      }
    >
      <span
        className={
          compact
            ? "font-serif text-[clamp(1.65rem,4vw,2.15rem)] font-medium tabular-nums text-[#F8FAFC]"
            : "font-serif text-[clamp(2.25rem,6vw,3.75rem)] font-medium tabular-nums text-[#F8FAFC]"
        }
      >
        {value}
      </span>
      <span
        className={
          compact
            ? "mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFE094]"
            : "mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFE094]"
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
      className="relative overflow-hidden border-t border-[#F5C76B]/18 bg-gradient-to-b from-[#06120D] via-[#1C0A0E] to-[#06120D] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(245,199,107,0.14),rgba(168,28,38,0.18)_45%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C76B]/48 bg-[#3A0E16]/84 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFF0C2]">
            {state.ready && state.isChristmasSeason ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-[#FFE094]" aria-hidden="true" />
                {state.isChristmasDay ? "Merry Christmas Day" : "Season of Joy"}
              </>
            ) : (
              <>
                <Snowflake className="h-3.5 w-3.5 text-[#FFE094]" aria-hidden="true" />
                Counting Down To December 25
              </>
            )}
          </div>

          {state.ready && state.isChristmasSeason ? (
            <>
              <h2 className="text-safe-shadow mt-5 font-serif text-[clamp(2.1rem,5.4vw,3.85rem)] font-medium leading-[1.1] tracking-tight text-[#F8FAFC]">
                Christmas magic{" "}
                <span className="text-[#FFE094]">never ends.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-[clamp(0.95rem,1.5vw,1.06rem)] leading-relaxed text-[#E2E8F0]">
                Keep the glow close tonight — laughter shared around warm lights
                stays bright long after the calendar turns.
              </p>

              <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-[#E2E8F0]">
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
              <h2 className="text-safe-shadow mt-5 font-serif text-[clamp(1.95rem,4.5vw,3.2rem)] font-medium leading-[1.12] tracking-tight text-[#F8FAFC]">
                Until Christmas Eve Falls Silent
              </h2>
              <p className="mx-auto mt-3 max-w-md text-[clamp(0.92rem,1.4vw,1.02rem)] leading-relaxed text-[#D8E0EE]">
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
