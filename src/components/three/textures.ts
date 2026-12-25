import * as THREE from "three";
import type { PaperPattern } from "@/types";

export interface GiftTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const giftTextureCache = new Map<string, GiftTextureSet>();
const ribbonTextureCache = new Map<string, THREE.CanvasTexture>();
let snowSpriteCache: THREE.CanvasTexture | null = null;
let floorTextureCache: THREE.CanvasTexture | null = null;

function createCanvas(size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  return { canvas, ctx };
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function getGiftPaperTextures(
  pattern: PaperPattern,
  primaryHex: string,
  secondaryHex: string
): GiftTextureSet {
  const key = `${pattern}:${primaryHex}:${secondaryHex}`;
  const cached = giftTextureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const { canvas, ctx } = createCanvas(size);
  const { canvas: bumpCanvas, ctx: bumpCtx } = createCanvas(size);

  if (!ctx || !bumpCtx) {
    const fallback = new THREE.CanvasTexture(canvas);
    return { map: fallback, bumpMap: fallback };
  }

  // Base gradient fill
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, primaryHex);
  grad.addColorStop(0.55, secondaryHex);
  grad.addColorStop(1, primaryHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bumpCtx.fillStyle = "#808080";
  bumpCtx.fillRect(0, 0, size, size);

  const rand = seededRandom(key.length * 919 + pattern.charCodeAt(0) * 31);

  if (pattern === "fluted-gold") {
    // Micro-fluted vertical metallic grooves + subtle champagne foil sparkle
    for (let x = 0; x < size; x += 8) {
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, "rgba(255, 240, 196, 0.22)");
      g.addColorStop(0.5, "rgba(70, 42, 10, 0.22)");
      g.addColorStop(1, "rgba(255, 240, 196, 0.22)");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 8, size);

      const bg = bumpCtx.createLinearGradient(x, 0, x + 8, 0);
      bg.addColorStop(0, "#b8b8b8");
      bg.addColorStop(0.5, "#4a4a4a");
      bg.addColorStop(1, "#b8b8b8");
      bumpCtx.fillStyle = bg;
      bumpCtx.fillRect(x, 0, 8, size);
    }
    // Delicate diamond foil pinstripes
    ctx.strokeStyle = "rgba(255, 232, 175, 0.14)";
    ctx.lineWidth = 1.2;
    for (let i = -size; i < size * 2; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (pattern === "herringbone-crimson") {
    // Luxury woven linen herringbone with faint antique gold flecks
    ctx.strokeStyle = "rgba(255, 210, 195, 0.08)";
    ctx.lineWidth = 2;
    bumpCtx.strokeStyle = "#a8a8a8";
    bumpCtx.lineWidth = 2;

    const step = 16;
    for (let y = 0; y < size + step; y += step) {
      for (let x = 0; x < size + step; x += step * 2) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step, y + step * 0.5);
        ctx.lineTo(x + step * 2, y);
        ctx.stroke();

        bumpCtx.beginPath();
        bumpCtx.moveTo(x, y);
        bumpCtx.lineTo(x + step, y + step * 0.5);
        bumpCtx.lineTo(x + step * 2, y);
        bumpCtx.stroke();
      }
    }
    // Fine gold foil flecks
    for (let i = 0; i < 420; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      ctx.fillStyle = `rgba(245, 199, 107, ${0.05 + rand() * 0.16})`;
      ctx.fillRect(fx, fy, 2, 2);
    }
  } else if (pattern === "constellation-midnight") {
    // Subtle dark silk sheen + gold micro-stars & thin starburst geometry
    for (let i = 0; i < 650; i++) {
      const fx = rand() * size;
      const fy = rand() * size;
      const r = rand() < 0.08 ? 1.8 : 0.7;
      ctx.fillStyle = `rgba(245, 215, 145, ${0.15 + rand() * 0.5})`;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      if (r > 1.2) {
        bumpCtx.fillStyle = "#cccccc";
        bumpCtx.beginPath();
        bumpCtx.arc(fx, fy, r + 0.5, 0, Math.PI * 2);
        bumpCtx.fill();
      }
    }
    // Subtle 4-point star motifs
    const stars = [
      [96, 110, 18],
      [340, 140, 22],
      [210, 310, 26],
      [420, 380, 16],
      [95, 420, 14],
    ];
    ctx.strokeStyle = "rgba(245, 199, 107, 0.42)";
    ctx.lineWidth = 1.2;
    for (const [sx, sy, len] of stars) {
      ctx.beginPath();
      ctx.moveTo(sx - len, sy);
      ctx.lineTo(sx + len, sy);
      ctx.moveTo(sx, sy - len);
      ctx.lineTo(sx, sy + len);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 232, 170, 0.7)";
      ctx.fill();
    }
  } else {
    // botanical-emerald: rich gilded diamond lattice & fine leaf motif
    const cell = 64;
    ctx.strokeStyle = "rgba(240, 198, 110, 0.24)";
    ctx.lineWidth = 1.5;
    bumpCtx.strokeStyle = "#b0b0b0";
    bumpCtx.lineWidth = 2;

    for (let y = 0; y <= size; y += cell) {
      for (let x = 0; x <= size; x += cell) {
        ctx.beginPath();
        ctx.moveTo(x + cell / 2, y);
        ctx.lineTo(x + cell, y + cell / 2);
        ctx.lineTo(x + cell / 2, y + cell);
        ctx.lineTo(x, y + cell / 2);
        ctx.closePath();
        ctx.stroke();

        bumpCtx.beginPath();
        bumpCtx.moveTo(x + cell / 2, y);
        bumpCtx.lineTo(x + cell, y + cell / 2);
        bumpCtx.lineTo(x + cell / 2, y + cell);
        bumpCtx.lineTo(x, y + cell / 2);
        bumpCtx.closePath();
        bumpCtx.stroke();

        ctx.fillStyle = "rgba(240, 198, 110, 0.36)";
        ctx.beginPath();
        ctx.arc(x + cell / 2, y + cell / 2, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle paper grain overlay
  for (let i = 0; i < 1800; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const alpha = rand() * 0.04;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(gx, gy, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  const set = { map, bumpMap };
  giftTextureCache.set(key, set);
  return set;
}

export function getRibbonTexture(
  ribbonHex: string,
  edgeHex: string
): THREE.CanvasTexture {
  const key = `${ribbonHex}:${edgeHex}`;
  const cached = ribbonTextureCache.get(key);
  if (cached) return cached;

  const width = 256;
  const height = 256;
  const { canvas, ctx } = createCanvas(width);
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Silky center sheen gradient
  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, ribbonHex);
  grad.addColorStop(0.5, ribbonHex);
  grad.addColorStop(1, ribbonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle diagonal twill satin sheen
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  for (let i = -height; i < width * 2; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + height * 0.5, height);
    ctx.stroke();
  }

  // Stitched metallic edges
  ctx.fillStyle = edgeHex;
  ctx.fillRect(0, 0, 12, height);
  ctx.fillRect(width - 12, 0, 12, height);

  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(20, height);
  ctx.moveTo(width - 20, 0);
  ctx.lineTo(width - 20, height);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  ribbonTextureCache.set(key, tex);
  return tex;
}

export function getSnowSpriteTexture(): THREE.CanvasTexture {
  if (snowSpriteCache) return snowSpriteCache;

  const size = 128;
  const { canvas, ctx } = createCanvas(size);
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(248, 250, 255, 0.85)");
    grad.addColorStop(0.6, "rgba(220, 232, 255, 0.22)");
    grad.addColorStop(1, "rgba(220, 232, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  snowSpriteCache = new THREE.CanvasTexture(canvas);
  return snowSpriteCache;
}

export function getFloorFrostTexture(): THREE.CanvasTexture {
  if (floorTextureCache) return floorTextureCache;

  const size = 512;
  const { canvas, ctx } = createCanvas(size);
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      20,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "#1d273f");
    grad.addColorStop(0.45, "#0f1728");
    grad.addColorStop(1, "#050810");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const rand = seededRandom(7731);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = rand() < 0.08 ? 1.8 : 0.8;
      ctx.fillStyle = `rgba(240, 246, 255, ${0.03 + rand() * 0.14})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  floorTextureCache = tex;
  return tex;
}
