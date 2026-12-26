"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SnowfallOverlayProps {
  active: boolean;
  reducedMotion: boolean;
}

type SpriteKind = "soft" | "gold" | "bokeh" | "crystal";

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  windFactor: number;
  alpha: number;
  twinkleAmp: number;
  twinkleFreq: number;
  rotation: number;
  spin: number;
  kind: SpriteKind;
}

interface SpriteSet {
  soft: HTMLCanvasElement;
  gold: HTMLCanvasElement;
  bokeh: HTMLCanvasElement;
  crystal: HTMLCanvasElement;
}

function createRadialSprite(
  size: number,
  stops: Array<[number, string]>
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function createCrystalSprite(size: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const half = size / 2;
  const arm = size * 0.39;

  // Soft icy halo behind crystal arms
  const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.92);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.72)");
  glow.addColorStop(0.28, "rgba(232, 244, 255, 0.28)");
  glow.addColorStop(1, "rgba(232, 244, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(half, half);
  ctx.strokeStyle = "rgba(248, 252, 255, 0.96)";
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Primary arm
    ctx.lineWidth = Math.max(1.3, size * 0.032);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -arm);
    ctx.stroke();

    // Outer chevrons
    ctx.lineWidth = Math.max(1, size * 0.022);
    for (const [posRatio, branchLen] of [
      [0.44, 0.16],
      [0.72, 0.2],
    ]) {
      const y = -arm * posRatio;
      const b = arm * branchLen;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(-b * 0.78, y - b * 0.72);
      ctx.moveTo(0, y);
      ctx.lineTo(b * 0.78, y - b * 0.72);
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
  return c;
}

function createSnowSprites(): SpriteSet {
  return {
    soft: createRadialSprite(32, [
      [0, "rgba(255, 255, 255, 0.98)"],
      [0.32, "rgba(238, 246, 255, 0.72)"],
      [0.7, "rgba(220, 236, 255, 0.18)"],
      [1, "rgba(220, 236, 255, 0)"],
    ]),
    gold: createRadialSprite(32, [
      [0, "rgba(255, 247, 224, 0.95)"],
      [0.35, "rgba(245, 210, 128, 0.62)"],
      [0.72, "rgba(245, 199, 107, 0.15)"],
      [1, "rgba(245, 199, 107, 0)"],
    ]),
    bokeh: createRadialSprite(64, [
      [0, "rgba(248, 252, 255, 0.52)"],
      [0.45, "rgba(232, 242, 255, 0.22)"],
      [0.82, "rgba(218, 232, 255, 0.05)"],
      [1, "rgba(218, 232, 255, 0)"],
    ]),
    crystal: createCrystalSprite(64),
  };
}

function getTargetCount(width: number): number {
  if (width < 640) return 68;
  if (width < 1024) return 116;
  return 165;
}

function spawnFlake(width: number, height: number, randomY: boolean): Flake {
  const r = Math.random();

  // Far layer (~50%): crisp tiny background drift
  if (r < 0.5) {
    const isGold = Math.random() < 0.14;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18 - Math.random() * 40,
      size: 4 + Math.random() * 4.5,
      speedY: 18 + Math.random() * 20,
      driftAmp: 8 + Math.random() * 14,
      driftFreq: 0.45 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      windFactor: 0.35,
      alpha: 0.3 + Math.random() * 0.24,
      twinkleAmp: isGold ? 0.18 : 0.08,
      twinkleFreq: 1.2 + Math.random() * 1.4,
      rotation: 0,
      spin: 0,
      kind: isGold ? "gold" : "soft",
    };
  }

  // Mid layer (~34%): luminous flakes + crystalline stars
  if (r < 0.84) {
    const isCrystal = Math.random() < 0.34;
    const isGold = !isCrystal && Math.random() < 0.18;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -28 - Math.random() * 50,
      size: isCrystal ? 11 + Math.random() * 8 : 7.5 + Math.random() * 6,
      speedY: 34 + Math.random() * 30,
      driftAmp: 16 + Math.random() * 20,
      driftFreq: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      windFactor: 0.72,
      alpha: isCrystal ? 0.42 + Math.random() * 0.26 : 0.44 + Math.random() * 0.24,
      twinkleAmp: 0.12,
      twinkleFreq: 1.0 + Math.random() * 1.6,
      rotation: Math.random() * Math.PI * 2,
      spin: isCrystal ? (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.55) : 0,
      kind: isCrystal ? "crystal" : isGold ? "gold" : "soft",
    };
  }

  // Near layer (~16%): soft out-of-focus bokeh & hero crystals kept subtle for text readability
  const isCrystal = Math.random() < 0.38;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -42 - Math.random() * 70,
    size: isCrystal ? 17 + Math.random() * 10 : 20 + Math.random() * 18,
    speedY: 54 + Math.random() * 36,
    driftAmp: 22 + Math.random() * 24,
    driftFreq: 0.28 + Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2,
    windFactor: 1.15,
    alpha: isCrystal ? 0.26 + Math.random() * 0.16 : 0.22 + Math.random() * 0.16,
    twinkleAmp: 0.06,
    twinkleFreq: 0.8 + Math.random() * 0.9,
    rotation: Math.random() * Math.PI * 2,
    spin: isCrystal ? (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.36) : 0,
    kind: isCrystal ? "crystal" : "bokeh",
  };
}

export function SnowfallOverlay({ active, reducedMotion }: SnowfallOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!active) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const sprites = createSnowSprites();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let flakes: Flake[] = [];
    let pointerWindTarget = 0;
    let pointerWind = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let tabHidden = document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = getTargetCount(width);
      if (flakes.length === 0) {
        flakes = Array.from({ length: target }, () => spawnFlake(width, height, true));
      } else if (flakes.length < target) {
        while (flakes.length < target) {
          flakes.push(spawnFlake(width, height, true));
        }
      } else if (flakes.length > target) {
        flakes.length = target;
      }
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sprite = sprites[f.kind];
        const twinkle =
          1 - f.twinkleAmp * (0.5 + 0.5 * Math.sin(timeSec * f.twinkleFreq + f.phase));
        const alpha = Math.max(0.05, Math.min(0.85, f.alpha * twinkle));
        const half = f.size / 2;

        ctx.globalAlpha = alpha;
        if (f.kind === "crystal") {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, f.x - half, f.y - half, f.size, f.size);
        }
      }

      ctx.globalAlpha = 1;
    };

    resize();

    // Respect reduced-motion: draw a single delicate static winter frame with zero loop
    if (reducedMotion) {
      flakes = Array.from({ length: Math.round(getTargetCount(width) * 0.45) }, () =>
        spawnFlake(width, height, true)
      );
      drawFrame(0);
      window.addEventListener("resize", resize);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const norm = (e.clientX / Math.max(1, width)) * 2 - 1;
      pointerWindTarget = norm * 28;
    };

    const onPointerLeave = () => {
      pointerWindTarget = 0;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Smoothly decay pointer breeze back toward zero when idle
      pointerWind += (pointerWindTarget - pointerWind) * Math.min(1, dt * 2.2);
      pointerWindTarget *= Math.pow(0.82, dt * 6);

      const gust = Math.sin(elapsed * 0.22) * 14 + Math.sin(elapsed * 0.53) * 6;
      const baseWind = gust + pointerWind;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp;
        f.x += (baseWind * f.windFactor + sway) * dt;
        f.y += f.speedY * dt;
        if (f.spin !== 0) {
          f.rotation += f.spin * dt;
        }

        const margin = Math.max(48, f.size);
        if (f.y > height + margin) {
          flakes[i] = spawnFlake(width, height, false);
          continue;
        }
        if (f.x > width + margin) {
          f.x = -margin;
        } else if (f.x < -margin) {
          f.x = width + margin;
        }
      }

      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || tabHidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibilityChange = () => {
      tabHidden = document.hidden;
      if (tabHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-[25] transition-opacity duration-700",
        active ? "opacity-100" : "opacity-0"
      )}
    />
  );
}
