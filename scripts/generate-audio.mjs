import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const OUT_DIR = path.join(process.cwd(), "public", "audio");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeStereoWav(filename, left, right) {
  const numSamples = left.length;
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function applySimpleReverb(left, right, decay = 0.34) {
  const delays = [
    Math.floor(SAMPLE_RATE * 0.043),
    Math.floor(SAMPLE_RATE * 0.079),
    Math.floor(SAMPLE_RATE * 0.131),
    Math.floor(SAMPLE_RATE * 0.217),
  ];
  const outL = new Float32Array(left);
  const outR = new Float32Array(right);

  for (let d = 0; d < delays.length; d++) {
    const delay = delays[d];
    const gain = decay * Math.pow(0.68, d);
    for (let i = delay; i < left.length; i++) {
      outL[i] += (d % 2 === 0 ? left[i - delay] : right[i - delay]) * gain;
      outR[i] += (d % 2 === 0 ? right[i - delay] : left[i - delay]) * gain;
    }
  }
  return [outL, outR];
}

function addBellTone(left, right, startSec, freq, durSec, amp, pan = 0, bright = 1) {
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  const end = Math.min(left.length, start + len);
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = start; i < end; i++) {
    const t = (i - start) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.012);
    const env = attack * Math.exp(-t * (3.2 / durSec));
    const overtoneEnv = attack * Math.exp(-t * (5.6 / durSec));

    const fundamental = Math.sin(2 * Math.PI * freq * t);
    const harmonic2 = 0.24 * bright * Math.sin(2 * Math.PI * freq * 2.0 * t);
    const shimmer = 0.09 * bright * Math.sin(2 * Math.PI * freq * 3.004 * t) * overtoneEnv;
    const sample = (fundamental + harmonic2 + shimmer) * env * amp;

    left[i] += sample * panL;
    right[i] += sample * panR;
  }
}

function normalize(left, right, peakTarget = 0.72) {
  let max = 0.0001;
  for (let i = 0; i < left.length; i++) {
    const a = Math.abs(left[i]);
    const b = Math.abs(right[i]);
    if (a > max) max = a;
    if (b > max) max = b;
  }
  const scale = peakTarget / max;
  for (let i = 0; i < left.length; i++) {
    left[i] *= scale;
    right[i] *= scale;
  }
}

function seededNoise(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff - 0.5;
  };
}

function addWhoosh(left, right, durSec, startSec, seed, amp = 0.2) {
  const rand = seededNoise(seed);
  const start = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < len && start + i < left.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.pow(Math.sin((t / durSec) * Math.PI), 1.65) * amp;
    const w = rand();
    const cutoff = 0.018 + 0.14 * Math.min(1, t / durSec);
    lp = lp + cutoff * (w - lp);
    hp = hp + 0.008 * (lp - hp);
    const band = lp - hp;
    const pan = Math.sin(t * 2.5) * 0.35;
    left[start + i] += band * env * (1 - pan * 0.4);
    right[start + i] += band * env * (1 + pan * 0.4);
  }
}

function generateAmbience() {
  const dur = 12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rand = seededNoise(20261225);

  const freqs = [
    { f: 146.8333, a: 0.14, p: -0.2 },
    { f: 220.0, a: 0.1, p: 0.2 },
    { f: 277.1667, a: 0.06, p: -0.35 },
    { f: 293.6667, a: 0.075, p: 0.3 },
    { f: 369.9167, a: 0.055, p: -0.1 },
    { f: 440.0, a: 0.035, p: 0.25 },
  ];

  let b0 = 0;
  let b1 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const phase = (i / n) * 2 * Math.PI;
    const swell = 0.72 + 0.28 * Math.sin(phase - Math.PI / 2);
    let padL = 0;
    let padR = 0;
    for (const voice of freqs) {
      const cycles = Math.round(voice.f * dur);
      const exactFreq = cycles / dur;
      const shimmer = 0.85 + 0.15 * Math.sin(phase * 2 + voice.p * 4);
      const s = Math.sin(2 * Math.PI * exactFreq * t) * voice.a * shimmer * swell;
      const panL = Math.cos(((voice.p + 1) * Math.PI) / 4);
      const panR = Math.sin(((voice.p + 1) * Math.PI) / 4);
      padL += s * panL;
      padR += s * panR;
    }
    const white = rand() * 0.08;
    b0 = 0.992 * b0 + 0.008 * white;
    b1 = 0.985 * b1 + 0.015 * b0;
    const breezeEnv = Math.sin((i / n) * Math.PI);
    const breeze = b1 * (0.28 + 0.2 * breezeEnv);
    left[i] = padL + breeze * 0.9;
    right[i] = padR + breeze * 1.1;
  }

  const notes = [
    [0.8, 587.33, -0.35],
    [2.3, 739.99, 0.3],
    [4.1, 880.0, -0.2],
    [6.0, 659.25, 0.35],
    [7.8, 587.33, -0.25],
    [9.4, 739.99, 0.2],
    [10.6, 1174.66, -0.15],
  ];
  for (const [start, freq, pan] of notes) {
    addBellTone(left, right, start, freq, 1.8, 0.08, pan);
  }
  normalize(left, right, 0.38);
  writeStereoWav("ambience.wav", left, right);
}

function generateSelect() {
  const dur = 0.55;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  addBellTone(left, right, 0.0, 880.0, 0.42, 0.45, -0.12);
  addBellTone(left, right, 0.045, 1318.51, 0.46, 0.28, 0.16);
  [left, right] = applySimpleReverb(left, right, 0.24);
  normalize(left, right, 0.48);
  writeStereoWav("select.wav", left, right);
}

function generateClick() {
  const dur = 0.18;
  const n = Math.floor(SAMPLE_RATE * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 36);
    const s =
      (Math.sin(2 * Math.PI * 660 * t) * 0.7 +
        Math.sin(2 * Math.PI * 1320 * t) * 0.22) *
      env;
    left[i] = s;
    right[i] = s;
  }
  normalize(left, right, 0.32);
  writeStereoWav("click.wav", left, right);
}

function generateOpenGolden() {
  const dur = 2.15;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  addWhoosh(left, right, 1.35, 0.0, 101, 0.18);
  const warm = [
    [0.08, 293.67, 1.9, 0.22, -0.25],
    [0.34, 440.0, 1.65, 0.24, 0.18],
    [0.62, 554.37, 1.45, 0.22, -0.15],
    [0.9, 739.99, 1.25, 0.26, 0.2],
    [1.18, 880.0, 0.95, 0.24, 0.0],
  ];
  for (const [s, f, d, a, p] of warm) addBellTone(left, right, s, f, d, a, p, 1.2);
  [left, right] = applySimpleReverb(left, right, 0.45);
  normalize(left, right, 0.62);
  writeStereoWav("open-golden.wav", left, right);
}

function generateOpenRed() {
  const dur = 1.45;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < Math.floor(0.14 * SAMPLE_RATE); i++) {
    const t = i / SAMPLE_RATE;
    const freq = 320 * Math.exp(-t * 18) + 85;
    const env = Math.sin(Math.min(1, t / 0.015) * (Math.PI / 2)) * Math.exp(-t * 28);
    const s = Math.sin(2 * Math.PI * freq * t) * env * 0.45;
    left[i] += s;
    right[i] += s;
  }
  addWhoosh(left, right, 0.45, 0.06, 202, 0.26);
  const joy = [
    [0.12, 523.25, 0.45, 0.28, -0.35],
    [0.2, 659.25, 0.45, 0.28, 0.3],
    [0.28, 783.99, 0.5, 0.3, -0.2],
    [0.37, 1046.5, 0.6, 0.32, 0.25],
    [0.48, 1318.5, 0.65, 0.24, -0.15],
    [0.6, 1567.98, 0.65, 0.2, 0.15],
  ];
  for (const [s, f, d, a, p] of joy) addBellTone(left, right, s, f, d, a, p, 1.35);
  [left, right] = applySimpleReverb(left, right, 0.3);
  normalize(left, right, 0.64);
  writeStereoWav("open-red.wav", left, right);
}

function generateOpenMidnight() {
  const dur = 2.1;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  addWhoosh(left, right, 1.6, 0.0, 303, 0.22);
  const stars = [
    [0.1, 329.63, 1.75, 0.2, -0.45],
    [0.32, 493.88, 1.55, 0.2, 0.4],
    [0.54, 739.99, 1.35, 0.22, -0.3],
    [0.78, 987.77, 1.25, 0.24, 0.35],
    [1.04, 1318.51, 1.0, 0.22, -0.2],
    [1.26, 1975.53, 0.8, 0.14, 0.15],
  ];
  for (const [s, f, d, a, p] of stars) addBellTone(left, right, s, f, d, a, p, 0.75);
  [left, right] = applySimpleReverb(left, right, 0.48);
  normalize(left, right, 0.6);
  writeStereoWav("open-midnight.wav", left, right);
}

function generateOpenSpecial() {
  const dur = 2.4;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const rand = seededNoise(404);
  addWhoosh(left, right, 1.2, 0.0, 405, 0.22);
  const grand = [
    [0.05, 261.63, 2.1, 0.22, -0.3],
    [0.24, 329.63, 1.9, 0.2, 0.25],
    [0.44, 392.0, 1.8, 0.24, -0.15],
    [0.64, 523.25, 1.65, 0.26, 0.2],
    [0.86, 659.25, 1.45, 0.24, -0.25],
    [1.1, 783.99, 1.25, 0.26, 0.15],
    [1.34, 1046.5, 1.0, 0.26, 0.0],
  ];
  for (const [s, f, d, a, p] of grand) addBellTone(left, right, s, f, d, a, p, 1.25);

  const bursts = [1.05, 1.52];
  for (const burstAt of bursts) {
    for (let k = 0; k < 22; k++) {
      const start = Math.floor((burstAt + k * 0.022 + Math.abs(rand()) * 0.04) * SAMPLE_RATE);
      const len = Math.floor(0.05 * SAMPLE_RATE);
      const freq = 1400 + Math.abs(rand()) * 2200;
      const pan = rand() * 1.4;
      const panL = Math.cos(((pan + 1) * Math.PI) / 4);
      const panR = Math.sin(((pan + 1) * Math.PI) / 4);
      for (let i = 0; i < len && start + i < left.length; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.exp(-t * 85) * 0.09;
        const s = Math.sin(2 * Math.PI * freq * t) * env;
        left[start + i] += s * panL;
        right[start + i] += s * panR;
      }
    }
  }
  [left, right] = applySimpleReverb(left, right, 0.42);
  normalize(left, right, 0.65);
  writeStereoWav("open-special.wav", left, right);
}

function generateRevealFile(filename, notes, reverb = 0.4) {
  const dur = 2.4;
  let left = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let right = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (const [s, f, d, a, p] of notes) {
    addBellTone(left, right, s, f, d, a, p, 1.05);
  }
  [left, right] = applySimpleReverb(left, right, reverb);
  normalize(left, right, 0.64);
  writeStereoWav(filename, left, right);
}

ensureDir(OUT_DIR);
generateAmbience();
generateSelect();
generateClick();
generateOpenGolden();
generateOpenRed();
generateOpenMidnight();
generateOpenSpecial();

generateRevealFile("reveal-golden.wav", [
  [0.0, 293.67, 2.1, 0.24, -0.32],
  [0.12, 369.99, 2.0, 0.22, -0.1],
  [0.24, 440.0, 1.9, 0.24, 0.14],
  [0.36, 554.37, 1.8, 0.22, 0.28],
  [0.5, 880.0, 1.7, 0.2, -0.15],
], 0.45);

generateRevealFile("reveal-red.wav", [
  [0.0, 523.25, 1.4, 0.26, -0.3],
  [0.09, 659.25, 1.4, 0.24, 0.25],
  [0.18, 783.99, 1.5, 0.26, -0.15],
  [0.29, 1046.5, 1.6, 0.28, 0.15],
  [0.42, 1318.51, 1.4, 0.18, 0.0],
], 0.34);

generateRevealFile("reveal-midnight.wav", [
  [0.0, 329.63, 2.2, 0.2, -0.4],
  [0.16, 493.88, 2.0, 0.2, 0.38],
  [0.32, 659.25, 1.9, 0.2, -0.22],
  [0.48, 987.77, 1.8, 0.22, 0.25],
  [0.68, 1479.98, 1.5, 0.16, 0.0],
], 0.5);

generateRevealFile("reveal-special.wav", [
  [0.0, 261.63, 2.2, 0.24, -0.35],
  [0.1, 392.0, 2.1, 0.22, -0.15],
  [0.2, 523.25, 2.0, 0.24, 0.1],
  [0.32, 659.25, 1.9, 0.24, 0.25],
  [0.45, 783.99, 1.8, 0.24, -0.2],
  [0.6, 1046.5, 1.65, 0.26, 0.1],
], 0.44);

fs.copyFileSync(path.join(OUT_DIR, "open-golden.wav"), path.join(OUT_DIR, "open.wav"));
fs.copyFileSync(path.join(OUT_DIR, "reveal-golden.wav"), path.join(OUT_DIR, "reveal.wav"));
console.log("Generated unique gift audio assets in", OUT_DIR);
