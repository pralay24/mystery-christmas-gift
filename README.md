# Mystery Christmas Gift 🎁

An interactive, cinematic 3D Christmas gift experience built with **Next.js (App Router)**, **Three.js**, **React Three Fiber**, **Drei**, **GSAP**, **Framer Motion**, **Tailwind CSS**, **Lucide React**, and **Howler.js**.

## Highlights

- **Cinematic Intro Loader** — GSAP sequence with golden particles, snowfall, illuminating fairy lights, glowing centerpiece gift, `Skip Intro`, and `prefers-reduced-motion` support.
- **Full-Screen 3D Hero** — Mouse-reactive signature keepsake gift with orbiting metallic ribbons, volumetric light shafts, backdrop pines, instanced snow, and floating golden embers.
- **Four Completely Unique Mystery Gifts**:
  - **01 · The Golden Mystery** — Fluted gold luxury box, champagne metallic ribbon, slow vitrine lid lift (`luxury-lift`), golden prism core, rising golden particles, warm golden atmosphere, and haute-couture foil greeting card.
  - **02 · The Red Surprise** — Plush crimson velvet box, glossy red satin ribbon, playful bouncing pop with unfolding velvet walls (`playful-unfold`), red & white confetti burst, glowing 3D hearts & snowflakes, crimson atmosphere, and spring-popped friendship card.
  - **03 · The Midnight Present** — Midnight blue & silver box, glowing electric-blue ribbon, levitating box with 180° spinning lid (`mystic-levitate`), blue spiral star crystals, emerging 3D wish card, blue winter night atmosphere, and interactive starlight wish card with shooting star trigger.
  - **04 · The Christmas Special** — Forest emerald & gold unfolding box, crimson-gold festive ribbon, cinematic unfolding (`cinematic-tree`), rising miniature glowing 3D Christmas tree, two staggered golden firework starbursts, magical emerald forest atmosphere, and grand celebration showcase.
- **Independent State & Replay** — Concurrent opening lock, per-gift opening & reveal sound effects, dynamic reactive scene lighting, `Replay Animation`, `Open Another Gift`, `Wide View`, `Re-wrap All`, and `?gift=<id>` share deep-links.
- **Christmas Wish Wall** — Validated form with character counters, quick prompt inspiration, empty state, heart toggles, delete controls, and a modular async `localStorage` data layer.
- **Hydration-Safe Countdown** — Real-time countdown targeting December 25, switching cleanly to `"Christmas magic never ends."` on and after December 25 alongside a next-Christmas ticker.
- **Final 3D Christmas Tree** — Lazily mounted glowing evergreen with golden spiral garland, instanced fairy bulbs and ornaments, rotating North Star topper, and `Back To Top`.
- **Optional Sound Design** — Off by default (no autoplay), backed by procedurally generated stereo WAV effects in `public/audio/` played via Howler.js.

## Getting Started

```bash
npm install
npm run generate-audio   # optional: regenerate WAV effects in public/audio/
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build for production
- `npm run start` — Start the production server
- `npm run lint` — Run `next typegen && tsc --noEmit`
- `npm run generate-audio` — Regenerate procedural stereo WAV audio assets

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19 & TypeScript
- Tailwind CSS v4
- Three.js, React Three Fiber v9, Drei v10
- GSAP & Framer Motion
- Howler.js & Lucide React
