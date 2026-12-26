"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Heart,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Stars,
  Trash2,
} from "lucide-react";
import type { WishItem } from "@/types";
import { Button } from "@/components/ui/Button";
import {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  WISH_PROMPTS,
  getFeaturedWishes,
  validateWishInput,
  wishRepository,
  type WishValidationError,
} from "@/lib/wishStorage";
import { cn, formatRelativeDate } from "@/lib/utils";
import { fadeUpVariant, LUXE_EASE } from "@/lib/animations";

interface ToneTheme {
  surface: string;
  innerBorder: string;
  glow: string;
  cord: string;
  capGradient: string;
  ringBorder: string;
  authorText: string;
  badgeBg: string;
  ornamentDot: string;
  label: string;
}

const TONE_THEMES: Record<WishItem["tone"], ToneTheme> = {
  gold: {
    surface:
      "bg-gradient-to-b from-[#2A1E08]/95 via-[#171107]/96 to-[#0B0C14]/98 border-[#F5C76B]/48",
    innerBorder: "border-[#F5C76B]/22",
    glow: "shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_28px_rgba(245,199,107,0.14)] hover:shadow-[0_28px_62px_rgba(0,0,0,0.7),0_0_38px_rgba(245,199,107,0.28)]",
    cord: "from-[#F5C76B]/30 via-[#F5C76B]/75 to-[#FFF1C4]/90",
    capGradient: "from-[#FFF1C4] via-[#D8A84E] to-[#7A5416]",
    ringBorder: "border-[#FFE29A]",
    authorText: "text-[#FFE39A]",
    badgeBg: "bg-[#F5C76B]/14 border-[#F5C76B]/32",
    ornamentDot: "bg-[#F5C76B]",
    label: "Golden Star",
  },
  ruby: {
    surface:
      "bg-gradient-to-b from-[#360D16]/95 via-[#1D080E]/96 to-[#0C0B14]/98 border-[#FCA5A5]/42",
    innerBorder: "border-[#FDA4AF]/20",
    glow: "shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_28px_rgba(225,65,85,0.16)] hover:shadow-[0_28px_62px_rgba(0,0,0,0.7),0_0_38px_rgba(248,113,113,0.28)]",
    cord: "from-[#F5C76B]/28 via-[#F2B8A0]/70 to-[#FFE4D6]/88",
    capGradient: "from-[#FFE5D9] via-[#D99B82] to-[#7C3E2D]",
    ringBorder: "border-[#FECACA]",
    authorText: "text-[#FFD1D6]",
    badgeBg: "bg-[#FB7185]/14 border-[#FDA4AF]/30",
    ornamentDot: "bg-[#FB7185]",
    label: "Crimson Bauble",
  },
  emerald: {
    surface:
      "bg-gradient-to-b from-[#0C3328]/95 via-[#071D18]/96 to-[#080E14]/98 border-[#6EE7B7]/40",
    innerBorder: "border-[#6EE7B7]/20",
    glow: "shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_28px_rgba(52,211,153,0.14)] hover:shadow-[0_28px_62px_rgba(0,0,0,0.7),0_0_38px_rgba(110,231,183,0.26)]",
    cord: "from-[#F5C76B]/28 via-[#E6C174]/72 to-[#FFF0C2]/88",
    capGradient: "from-[#FFF1C4] via-[#C9A255] to-[#6B4F19]",
    ringBorder: "border-[#E6C174]",
    authorText: "text-[#A7F3D0]",
    badgeBg: "bg-[#34D399]/14 border-[#6EE7B7]/28",
    ornamentDot: "bg-[#34D399]",
    label: "Pine Keepsake",
  },
  midnight: {
    surface:
      "bg-gradient-to-b from-[#102652]/95 via-[#0A1632]/96 to-[#070B16]/98 border-[#93C5FD]/44",
    innerBorder: "border-[#BFDBFE]/20",
    glow: "shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_28px_rgba(96,165,250,0.16)] hover:shadow-[0_28px_62px_rgba(0,0,0,0.7),0_0_38px_rgba(147,197,253,0.28)]",
    cord: "from-[#E2E8F0]/28 via-[#BFDBFE]/72 to-[#F8FAFC]/88",
    capGradient: "from-[#F8FAFC] via-[#94A3B8] to-[#334155]",
    ringBorder: "border-[#BFDBFE]",
    authorText: "text-[#CBE3FF]",
    badgeBg: "bg-[#60A5FA]/14 border-[#93C5FD]/30",
    ornamentDot: "bg-[#93C5FD]",
    label: "Winter Night",
  },
};

const GARLAND_BULBS = [
  { left: "6%", top: "28.4%", color: "#FFE8AC", delay: "0s" },
  { left: "16%", top: "49.2%", color: "#FCA5A5", delay: "0.6s" },
  { left: "27%", top: "65.9%", color: "#FFE8AC", delay: "1.1s" },
  { left: "39%", top: "76.8%", color: "#A7F3D0", delay: "0.4s" },
  { left: "50%", top: "80.0%", color: "#FFE8AC", delay: "1.6s" },
  { left: "61%", top: "76.8%", color: "#BFDBFE", delay: "0.9s" },
  { left: "73%", top: "65.9%", color: "#FFE8AC", delay: "0.2s" },
  { left: "84%", top: "49.2%", color: "#FCA5A5", delay: "1.3s" },
  { left: "94%", top: "28.4%", color: "#FFE8AC", delay: "0.7s" },
];

const CORD_HEIGHTS = ["sm:h-10", "sm:h-16", "sm:h-12", "sm:h-20"];
const REST_TILTS = [
  "sm:-rotate-[1.1deg]",
  "sm:rotate-[0.9deg]",
  "sm:rotate-[0.55deg]",
  "sm:-rotate-[0.85deg]",
];

interface WishWallProps {
  onWishSuccess: (message: string) => void;
  onWishError: (message: string) => void;
  onInteractionSound?: () => void;
}

function GarlandHeader() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto h-16 w-full select-none overflow-hidden sm:h-20"
    >
      {/* Draped pine garland + golden silk wire */}
      <svg
        viewBox="0 0 800 90"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="wishGarlandWire" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(245,199,107,0.18)" />
            <stop offset="50%" stopColor="rgba(245,199,107,0.78)" />
            <stop offset="100%" stopColor="rgba(245,199,107,0.18)" />
          </linearGradient>
          <linearGradient id="wishGarlandPine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(18,59,50,0.08)" />
            <stop offset="25%" stopColor="rgba(24,84,68,0.58)" />
            <stop offset="50%" stopColor="rgba(18,68,55,0.68)" />
            <stop offset="75%" stopColor="rgba(24,84,68,0.58)" />
            <stop offset="100%" stopColor="rgba(18,59,50,0.08)" />
          </linearGradient>
        </defs>
        <path
          d="M 0 12 Q 400 132 800 12"
          fill="none"
          stroke="url(#wishGarlandPine)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 0 12 Q 400 132 800 12"
          fill="none"
          stroke="url(#wishGarlandWire)"
          strokeWidth="1.6"
        />
        <path
          d="M 0 22 Q 400 144 800 22"
          fill="none"
          stroke="rgba(255,228,168,0.25)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
      </svg>

      {/* Fairy light bulbs nestled along the arch */}
      {GARLAND_BULBS.map((bulb, i) => (
        <span
          key={i}
          style={{
            left: bulb.left,
            top: bulb.top,
            backgroundColor: bulb.color,
            boxShadow: `0 0 14px 3px ${bulb.color}`,
            animationDelay: bulb.delay,
          }}
          className="wish-garland-bulb absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      ))}
    </div>
  );
}

interface OrnamentWishCardProps {
  wish: WishItem;
  index: number;
  highlighted: boolean;
  onToggleHeart: (id: string) => void;
  onRemove: (id: string) => void;
}

function OrnamentWishCard({
  wish,
  index,
  highlighted,
  onToggleHeart,
  onRemove,
}: OrnamentWishCardProps) {
  const theme = TONE_THEMES[wish.tone];
  const cordClass = CORD_HEIGHTS[index % CORD_HEIGHTS.length];
  const tiltClass = REST_TILTS[index % REST_TILTS.length];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{ duration: 0.4, ease: LUXE_EASE }}
      className="flex flex-col items-center"
    >
      {/* Hanging golden cord + brass eyelet ring + ribbed ornament cap */}
      <div
        aria-hidden="true"
        className="flex flex-col items-center"
      >
        <div
          className={cn(
            "h-7 w-[1.5px] bg-gradient-to-b",
            theme.cord,
            cordClass
          )}
        />
        <span
          className={cn(
            "h-3.5 w-3.5 -mb-1 rounded-full border-[1.75px] bg-transparent",
            theme.ringBorder
          )}
        />
        <div
          className={cn(
            "relative z-10 h-3 w-11 rounded-t-md border border-white/25 bg-gradient-to-r shadow-[0_2px_8px_rgba(0,0,0,0.55)]",
            theme.capGradient
          )}
        >
          <span className="absolute inset-x-1.5 bottom-0.5 h-[1px] bg-black/30" />
        </div>
      </div>

      {/* Heirloom ornament card body */}
      <article
        className={cn(
          "group relative w-full overflow-hidden rounded-[28px] border p-1.5 transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:rotate-0 focus-within:z-10 focus-within:rotate-0",
          theme.surface,
          theme.glow,
          tiltClass,
          highlighted &&
            "ring-2 ring-[#F5C76B] shadow-[0_0_40px_rgba(245,199,107,0.34)]"
        )}
      >
        {/* Subtle glass specular highlight across top-left curve */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14),transparent_68%)]"
        />

        {/* Delicate inner filigree frame */}
        <div
          className={cn(
            "relative flex h-full flex-col justify-between rounded-[22px] border px-5 pt-5 pb-4",
            theme.innerBorder
          )}
        >
          {/* Top festive ornament tag & sparkle mark */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F1F5F9]/90",
                  theme.badgeBg
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", theme.ornamentDot)}
                />
                {theme.label}
              </span>
              {highlighted ? (
                <span className="inline-flex items-center rounded-full border border-[#F5C76B]/55 bg-[#F5C76B]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FFF1C4]">
                  New
                </span>
              ) : wish.isSample ? (
                <span className="inline-flex items-center rounded-full border border-white/18 bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#CBD5E1]">
                  Featured
                </span>
              ) : null}
            </div>
            <Sparkles
              className={cn("h-3.5 w-3.5 shrink-0 opacity-70", theme.authorText)}
              aria-hidden="true"
            />
          </div>

          {/* Wish message */}
          <p className="relative z-10 whitespace-pre-wrap break-words font-serif text-[15.5px] leading-[1.6] text-[#F8FAFC]">
            &ldquo;{wish.message}&rdquo;
          </p>

          {/* Footer: Author + Heart / Delete controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/14 pt-3.5">
            <div className="min-w-0">
              <p
                className={cn(
                  "break-words font-serif text-sm font-medium",
                  theme.authorText
                )}
              >
                — {wish.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#CBD5E1]">
                {formatRelativeDate(wish.createdAt)}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleHeart(wish.id)}
                aria-label={wish.heartedByMe ? "Unlike wish" : "Heart wish"}
                aria-pressed={Boolean(wish.heartedByMe)}
                className={cn(
                  "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]",
                  wish.heartedByMe
                    ? "border-[#FCA5A5]/65 bg-[#991B1B]/72 text-white"
                    : "border-white/22 bg-white/[0.06] text-[#E2E8F0] hover:border-[#F5C76B]/60 hover:text-[#FFE8B0]"
                )}
              >
                <Heart
                  className={cn(
                    "h-3.5 w-3.5",
                    wish.heartedByMe && "fill-current"
                  )}
                  aria-hidden="true"
                />
                <span>{wish.hearts}</span>
              </button>

              {wish.canDelete && (
                <button
                  type="button"
                  onClick={() => onRemove(wish.id)}
                  aria-label={`Remove wish from ${wish.name}`}
                  className="inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/[0.05] text-[#E2E8F0] transition-colors hover:border-[#FCA5A5]/65 hover:text-[#FECACA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </motion.div>
  );
}

function EmptyGarlandOrnaments() {
  const placeholders = [
    { cord: "h-8", color: "border-[#F5C76B]/30", glow: "from-[#F5C76B]/12" },
    { cord: "h-14", color: "border-[#FCA5A5]/28", glow: "from-[#FCA5A5]/12" },
    { cord: "h-10", color: "border-[#93C5FD]/28", glow: "from-[#93C5FD]/12" },
  ];

  return (
    <div className="flex flex-col items-center rounded-b-3xl border border-t-0 border-dashed border-[#F5C76B]/28 bg-[#070D1D]/72 px-6 pb-12 pt-4 text-center backdrop-blur-md">
      <div
        aria-hidden="true"
        className="mb-6 flex items-start justify-center gap-6 sm:gap-10"
      >
        {placeholders.map((p, idx) => (
          <div key={idx} className="flex flex-col items-center opacity-75">
            <div className={cn("w-[1px] bg-gradient-to-b from-[#F5C76B]/60 to-white/20", p.cord)} />
            <span className="h-2 w-5 rounded-t-sm border border-[#F5C76B]/35 bg-[#F5C76B]/20" />
            <div
              className={cn(
                "flex h-16 w-14 items-center justify-center rounded-full border border-dashed bg-gradient-to-b to-transparent sm:h-20 sm:w-16",
                p.color,
                p.glow
              )}
            >
              <Stars className="h-4 w-4 text-[#FFE094]/65" />
            </div>
          </div>
        ))}
      </div>

      <h3 className="font-serif text-[clamp(1.35rem,3vw,1.7rem)] font-medium text-[#F8FAFC]">
        The Garland Is Waiting For Its First Ornament
      </h3>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#D5DCE8]">
        Write a wish on the left to hang the first glowing ornament card on the
        shared wall. Every visitor will see it shining right here.
      </p>
    </div>
  );
}

export function WishWall({
  onWishSuccess,
  onWishError,
  onInteractionSound,
}: WishWallProps) {
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [storageMode, setStorageMode] = useState<"live" | "offline">("live");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<WishValidationError>({});
  const [submitting, setSubmitting] = useState(false);
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const loadWishes = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const result = await wishRepository.list();
      setStorageMode(result.mode);
      // Keep the garland richly decorated even when the live wall is still empty
      setWishes(
        result.wishes.length > 0 ? result.wishes : getFeaturedWishes()
      );
    } catch (err) {
      setStorageMode("offline");
      setWishes(getFeaturedWishes());
      onWishError(
        err instanceof Error ? err.message : "Unable to reach live wall."
      );
    } finally {
      setLoaded(true);
      setRefreshing(false);
    }
  }, [onWishError]);

  useEffect(() => {
    loadWishes(false);
  }, [loadWishes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWishInput({ name, message });
    setErrors(validation);
    if (validation.name || validation.message) {
      onWishError(
        validation.name || validation.message || "Please check your wish."
      );
      return;
    }

    setSubmitting(true);
    onInteractionSound?.();

    try {
      const { wish: created, mode } = await wishRepository.create(
        { name, message },
        storageMode === "offline"
      );
      setStorageMode(mode);
      setWishes((prev) => {
        // When posting the first real live wish, drop placeholder featured cards
        const base = mode === "live" ? prev.filter((w) => !w.isSample) : prev;
        return [created, ...base];
      });
      setName("");
      setMessage("");
      setErrors({});
      setJustSubmittedId(created.id);
      onWishSuccess(
        mode === "live"
          ? "Your wish ornament is now hanging on the shared wall!"
          : "Your wish ornament was added locally to the garland!"
      );
      window.setTimeout(() => setJustSubmittedId(null), 3200);
    } catch (err) {
      onWishError(
        err instanceof Error ? err.message : "Could not save your wish."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleHeart = async (id: string) => {
    onInteractionSound?.();
    const target = wishes.find((w) => w.id === id);
    if (!target) return;
    try {
      const updated = await wishRepository.toggleHeart(id, target.hearts);
      setWishes((prev) =>
        prev.map((w) =>
          w.id === id
            ? { ...w, hearts: updated.hearts, heartedByMe: updated.heartedByMe }
            : w
        )
      );
    } catch (err) {
      onWishError(
        err instanceof Error ? err.message : "Unable to update heart."
      );
    }
  };

  const handleRemove = async (id: string) => {
    onInteractionSound?.();
    try {
      await wishRepository.remove(id);
      setWishes((prev) => prev.filter((w) => w.id !== id));
      onWishSuccess("Wish ornament removed from the garland.");
    } catch (err) {
      onWishError(
        err instanceof Error ? err.message : "Unable to delete wish."
      );
    }
  };

  const handleInspire = () => {
    onInteractionSound?.();
    const random = WISH_PROMPTS[Math.floor(Math.random() * WISH_PROMPTS.length)];
    setMessage(random);
    setErrors((prev) => ({ ...prev, message: undefined }));
  };

  const remaining = WISH_MESSAGE_MAX - message.length;

  return (
    <section
      id="wishes"
      className="relative overflow-hidden border-t border-[#F5C76B]/18 bg-gradient-to-b from-[#07140F] via-[#0B2219] to-[#06120D] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(24,94,72,0.34),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(168,28,38,0.28),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-1/2 h-[320px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.08),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.85rem,3.6vw,2.6rem)] leading-tight text-[#FFE29A]">
            Hang A Glowing Keepsake
          </p>
          <h2 className="text-safe-shadow mt-2 font-serif text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-[1.12] tracking-tight text-[#F8FAFC]">
            Christmas Wish Garland
          </h2>
          <p className="mt-4 text-[clamp(0.92rem,1.4vw,1.02rem)] leading-relaxed text-[#D8E0EE]">
            Write a hope, a thank-you note, or a quiet blessing. Each wish hangs
            like a golden ornament on our shared holiday garland.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Heirloom Gift Tag Wish Form */}
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            {/* Brass ribbon tie + tag eyelet above form */}
            <div aria-hidden="true" className="flex flex-col items-center">
              <div className="h-5 w-[1.5px] bg-gradient-to-b from-transparent via-[#F5C76B]/60 to-[#FFE6A3]" />
              <span className="z-10 -mb-2.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#F5C76B] bg-[#0B1224] shadow-[0_0_16px_rgba(245,199,107,0.35)]">
                <span className="h-2 w-2 rounded-full bg-[#FFE29A]" />
              </span>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="relative overflow-hidden rounded-[30px] border border-[#F5C76B]/42 bg-gradient-to-b from-[#2A0D13]/96 via-[#140B0C]/96 to-[#081711]/98 p-1.5 shadow-[0_28px_78px_rgba(0,0,0,0.6),0_0_32px_rgba(245,199,107,0.1)] backdrop-blur-xl"
            >
              <div className="rounded-[24px] border border-[#F5C76B]/18 p-5 pt-7 sm:p-7 sm:pt-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FFE094]/90">
                      Keepsake Tag
                    </p>
                    <h3 className="mt-0.5 font-serif text-xl font-medium text-[#F8FAFC]">
                      Hang Your Wish
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleInspire}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/14 px-3.5 py-1.5 text-xs font-medium text-[#FFF0C2] transition-colors hover:bg-[#F5C76B]/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspire me
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="wish-name"
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E2E8F0]"
                      >
                        Your Name
                      </label>
                      <span className="text-xs text-[#CBD5E1]">
                        {name.length}/{WISH_NAME_MAX}
                      </span>
                    </div>
                    <input
                      id="wish-name"
                      type="text"
                      maxLength={WISH_NAME_MAX}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name)
                          setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="e.g., Clara"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "wish-name-error" : undefined
                      }
                      className={cn(
                        "mt-2 w-full rounded-xl border bg-[#050814] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                        errors.name ? "border-[#FCA5A5]" : "border-white/20"
                      )}
                    />
                    {errors.name && (
                      <p
                        id="wish-name-error"
                        className="mt-1.5 text-xs font-medium text-[#FECACA]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="wish-message"
                        className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E2E8F0]"
                      >
                        Your Christmas Wish
                      </label>
                      <span
                        className={cn(
                          "text-xs",
                          remaining < 24
                            ? "font-semibold text-[#FFE094]"
                            : "text-[#CBD5E1]"
                        )}
                      >
                        {message.length}/{WISH_MESSAGE_MAX}
                      </span>
                    </div>
                    <textarea
                      id="wish-message"
                      rows={4}
                      maxLength={WISH_MESSAGE_MAX}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) {
                          setErrors((p) => ({ ...p, message: undefined }));
                        }
                      }}
                      placeholder="Write something warm for yourself, someone you love, or the year ahead..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "wish-message-error" : undefined
                      }
                      className={cn(
                        "mt-2 w-full resize-none rounded-xl border bg-[#050814] px-4 py-3 text-sm leading-relaxed text-[#F8FAFC] placeholder:text-[#94A3B8] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                        errors.message ? "border-[#FCA5A5]" : "border-white/20"
                      )}
                    />
                    {errors.message && (
                      <p
                        id="wish-message-error"
                        className="mt-1.5 text-xs font-medium text-[#FECACA]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        Hanging your ornament...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Hang Wish On Garland
                      </>
                    )}
                  </Button>

                  <p className="text-center text-xs text-[#CBD5E1]">
                    {storageMode === "offline"
                      ? "Preview mode · New wish cards save in this browser"
                      : "Public shared wall · Visible to everyone visiting this page"}
                  </p>
                </div>
              </div>
            </form>
          </motion.div>

          {/* Hanging Ornament Garland Board */}
          <div className="lg:col-span-7">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E2E8F0]">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 rounded-full",
                    storageMode === "offline"
                      ? "bg-[#FFE094]"
                      : wishes.length > 0
                      ? "bg-[#F5C76B] shadow-[0_0_10px_#F5C76B]"
                      : "bg-white/35"
                  )}
                />
                {storageMode === "offline"
                  ? `${wishes.length} ${wishes.length === 1 ? "Ornament" : "Ornaments"} · Local Preview`
                  : wishes.length === 0
                  ? "Awaiting the first ornament"
                  : `${wishes.length} ${wishes.length === 1 ? "Ornament" : "Ornaments"} Glowing`}
              </span>

              <button
                type="button"
                disabled={refreshing}
                onClick={() => {
                  onInteractionSound?.();
                  loadWishes(true);
                }}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#0A1020]/85 px-3 py-1 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#F5C76B]/55 hover:text-[#FFE8B0] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>

            {storageMode === "offline" && loaded && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F5C76B]/30 bg-[#1B1406]/72 px-4 py-2.5 text-xs text-[#FFE8B0]">
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F5C76B]" aria-hidden="true" />
                  Live wall is currently unreachable — showing featured ornaments &amp; wishes saved in this browser.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onInteractionSound?.();
                    loadWishes(true);
                  }}
                  className="cursor-pointer font-semibold underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                >
                  Retry live sync
                </button>
              </div>
            )}

            {/* Draped fairy-light pine garland across top of cards */}
            <div className="relative overflow-hidden rounded-t-3xl border border-b-0 border-[#F5C76B]/26 bg-gradient-to-b from-[#0E291F]/88 to-transparent px-1 pt-2">
              <GarlandHeader />
            </div>

            {!loaded ? (
              <div className="grid grid-cols-1 items-start gap-6 px-1 sm:grid-cols-2">
                {[0, 1].map((n) => (
                  <div key={n} className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-[1.5px] bg-[#F5C76B]/30",
                        n === 0 ? "h-8" : "h-14"
                      )}
                    />
                    <div className="h-3 w-10 rounded-t-md bg-[#F5C76B]/25" />
                    <div className="h-44 w-full animate-pulse rounded-[28px] border border-white/14 bg-[#0B1122]" />
                  </div>
                ))}
              </div>
            ) : wishes.length === 0 ? (
              <EmptyGarlandOrnaments />
            ) : (
              <div className="relative -mt-2 grid grid-cols-1 items-start gap-6 rounded-b-3xl border border-t-0 border-[#F5C76B]/22 bg-gradient-to-b from-[#091D15]/72 to-transparent px-4 pb-8 pt-1 sm:grid-cols-2 sm:px-5">
                <AnimatePresence initial={false}>
                  {wishes.map((wish, idx) => (
                    <OrnamentWishCard
                      key={wish.id}
                      wish={wish}
                      index={idx}
                      highlighted={justSubmittedId === wish.id}
                      onToggleHeart={handleToggleHeart}
                      onRemove={handleRemove}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
