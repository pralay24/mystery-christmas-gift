export type GiftId =
  | "golden-mystery"
  | "red-surprise"
  | "midnight-present"
  | "christmas-special";

export type RibbonStyle =
  | "classic-bow"
  | "double-rosette"
  | "winged-couture"
  | "crown-laurel";

export type TopperStyle =
  | "wax-seal"
  | "brass-tag"
  | "celestial-star"
  | "botanical-crest";

export type PaperPattern =
  | "fluted-gold"
  | "herringbone-crimson"
  | "constellation-midnight"
  | "botanical-emerald";

export type OpeningAnimationType =
  | "luxury-lift"
  | "playful-unfold"
  | "mystic-levitate"
  | "cinematic-tree";

export type ParticleEffectType =
  | "golden-float"
  | "red-white-confetti"
  | "blue-stars"
  | "golden-fireworks";

export type RevealThemeType =
  | "luxury-card"
  | "friendship-confetti"
  | "floating-wish"
  | "festive-forest";

export type SoundEffectKey =
  | "select"
  | "open"
  | "reveal"
  | "click"
  | "openGolden"
  | "openRed"
  | "openMidnight"
  | "openSpecial"
  | "revealGolden"
  | "revealRed"
  | "revealMidnight"
  | "revealSpecial";

export interface GiftBackgroundTheme {
  sectionBackdrop: string;
  stageGradient: string;
  stageBorder: string;
  fogColor: string;
  ambientColor: string;
  keyLightColor: string;
  rimLeftColor: string;
  rimRightColor: string;
  beamColor: string;
  fairyColor: string;
  statusBorder: string;
  statusText: string;
}

export interface GiftVisualConfig {
  boxColor: string;
  boxSecondaryColor: string;
  innerColor: string;
  ribbonColor: string;
  ribbonEdgeColor: string;
  ribbonEmissive: string;
  ribbonEmissiveBase: number;
  trimColor: string;
  accentLight: string;
  glowColor: string;
  particleColors: [string, string, string];
  boxMetalness: number;
  boxRoughness: number;
  ribbonMetalness: number;
  ribbonRoughness: number;
  ribbonStyle: RibbonStyle;
  topperStyle: TopperStyle;
  pattern: PaperPattern;
  hasUnfoldingWalls: boolean;
  positionOffset: [number, number, number];
  baseRotationY: number;
  dimensions: [number, number, number];
  lidHeight: number;
  cameraOffset: [number, number, number];
}

export interface GiftExperienceConfig {
  openingAnimation: OpeningAnimationType;
  particleEffect: ParticleEffectType;
  revealTheme: RevealThemeType;
  backgroundTheme: GiftBackgroundTheme;
  openSoundKey: SoundEffectKey;
  revealSoundKey: SoundEffectKey;
  lidDelayMs: number;
  revealDelayMs: number;
  openingLabel: string;
  animationBadge: string;
}

export interface GiftData {
  id: GiftId;
  number: string;
  title: string;
  shortTitle: string;
  teaser: string;
  moodLabel: string;
  surpriseType: string;
  headline: string;
  message: string;
  secondaryParagraph: string;
  quote: string;
  keepsakeBadge: string;
  keepsakeDetail: string;
  signature: string;
  shareText: string;
  visual: GiftVisualConfig;
  experience: GiftExperienceConfig;
}

export interface WishItem {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  hearts: number;
  heartedByMe?: boolean;
  canDelete?: boolean;
  isSample?: boolean;
  tone: "gold" | "ruby" | "emerald" | "midnight";
}

export interface CountdownState {
  ready: boolean;
  isChristmasSeason: boolean;
  isChristmasDay: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  nextYearDays: number;
  nextYearHours: number;
  nextYearMinutes: number;
  nextYearSeconds: number;
}
