"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import type { SoundEffectKey } from "@/types";

type SoundBank = {
  ambience: Howl;
} & Record<SoundEffectKey, Howl>;

export function useSound() {
  const [enabled, setEnabled] = useState(false);
  const bankRef = useRef<SoundBank | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const initBank = useCallback((): SoundBank => {
    if (bankRef.current) return bankRef.current;

    const bank: SoundBank = {
      ambience: new Howl({
        src: ["/audio/ambience.wav"],
        loop: true,
        volume: 0,
        html5: false,
        preload: true,
      }),
      select: new Howl({ src: ["/audio/select.wav"], volume: 0.34, preload: true }),
      open: new Howl({ src: ["/audio/open.wav"], volume: 0.44, preload: true }),
      reveal: new Howl({ src: ["/audio/reveal.wav"], volume: 0.42, preload: true }),
      click: new Howl({ src: ["/audio/click.wav"], volume: 0.24, preload: true }),
      openGolden: new Howl({ src: ["/audio/open-golden.wav"], volume: 0.48, preload: true }),
      openRed: new Howl({ src: ["/audio/open-red.wav"], volume: 0.46, preload: true }),
      openMidnight: new Howl({ src: ["/audio/open-midnight.wav"], volume: 0.44, preload: true }),
      openSpecial: new Howl({ src: ["/audio/open-special.wav"], volume: 0.5, preload: true }),
      revealGolden: new Howl({ src: ["/audio/reveal-golden.wav"], volume: 0.42, preload: true }),
      revealRed: new Howl({ src: ["/audio/reveal-red.wav"], volume: 0.42, preload: true }),
      revealMidnight: new Howl({ src: ["/audio/reveal-midnight.wav"], volume: 0.42, preload: true }),
      revealSpecial: new Howl({ src: ["/audio/reveal-special.wav"], volume: 0.44, preload: true }),
    };

    bankRef.current = bank;
    return bank;
  }, []);

  const toggleSound = useCallback(() => {
    const bank = initBank();
    setEnabled((prev) => {
      const next = !prev;
      enabledRef.current = next;
      if (next) {
        if (!bank.ambience.playing()) {
          bank.ambience.play();
        }
        bank.ambience.fade(bank.ambience.volume(), 0.22, 900);
        bank.click.play();
      } else {
        bank.ambience.fade(bank.ambience.volume(), 0, 450);
        window.setTimeout(() => {
          if (!enabledRef.current) {
            bank.ambience.pause();
          }
        }, 480);
      }
      return next;
    });
  }, [initBank]);

  const play = useCallback((key: SoundEffectKey) => {
    if (!enabledRef.current || !bankRef.current) return;
    try {
      bankRef.current[key].play();
    } catch {
      // Ignore audio decode/playback errors
    }
  }, []);

  useEffect(() => {
    return () => {
      if (bankRef.current) {
        Object.values(bankRef.current).forEach((howl) => {
          howl.stop();
          howl.unload();
        });
        bankRef.current = null;
      }
    };
  }, []);

  return { enabled, toggleSound, play };
}
