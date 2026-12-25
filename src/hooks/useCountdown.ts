"use client";

import { useState, useEffect } from "react";
import type { CountdownState } from "@/types";

function splitDuration(ms: number) {
  const safe = Math.max(0, ms);
  const totalSeconds = Math.floor(safe / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function computeCountdown(now: Date): CountdownState {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed, 11 = December
  const day = now.getDate();

  const isChristmasDay = month === 11 && day === 25;
  const isChristmasSeason = month === 11 && day >= 25;

  const thisYearChristmas = new Date(year, 11, 25, 0, 0, 0, 0);
  const nextYearChristmas = new Date(year + 1, 11, 25, 0, 0, 0, 0);

  const primary = isChristmasSeason
    ? { days: 0, hours: 0, minutes: 0, seconds: 0 }
    : splitDuration(thisYearChristmas.getTime() - now.getTime());

  const next = splitDuration(nextYearChristmas.getTime() - now.getTime());

  return {
    ready: true,
    isChristmasSeason,
    isChristmasDay,
    targetYear: isChristmasSeason ? year + 1 : year,
    ...primary,
    nextYearDays: next.days,
    nextYearHours: next.hours,
    nextYearMinutes: next.minutes,
    nextYearSeconds: next.seconds,
  };
}

const INITIAL_COUNTDOWN: CountdownState = {
  ready: false,
  isChristmasSeason: false,
  isChristmasDay: false,
  targetYear: 2026,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  nextYearDays: 0,
  nextYearHours: 0,
  nextYearMinutes: 0,
  nextYearSeconds: 0,
};

export function useCountdown(): CountdownState {
  const [state, setState] = useState<CountdownState>(INITIAL_COUNTDOWN);

  useEffect(() => {
    const update = () => setState(computeCountdown(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return state;
}
