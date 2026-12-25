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
  validateWishInput,
  wishRepository,
  type WishValidationError,
} from "@/lib/wishStorage";
import { cn, formatRelativeDate } from "@/lib/utils";
import { fadeUpVariant, LUXE_EASE } from "@/lib/animations";

const TONE_STYLES: Record<WishItem["tone"], string> = {
  gold: "from-[#221807] to-[#0A1020] border-[#F5C76B]/38",
  ruby: "from-[#2B0C12] to-[#0A1020] border-[#FCA5A5]/34",
  emerald: "from-[#0B2820] to-[#0A1020] border-[#6EE7B7]/32",
  midnight: "from-[#0E2044] to-[#0A1020] border-[#93C5FD]/32",
};

interface WishWallProps {
  onWishSuccess: (message: string) => void;
  onWishError: (message: string) => void;
  onInteractionSound?: () => void;
}

export function WishWall({
  onWishSuccess,
  onWishError,
  onInteractionSound,
}: WishWallProps) {
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<WishValidationError>({});
  const [submitting, setSubmitting] = useState(false);
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const loadWishes = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setLoadError(null);
    try {
      const items = await wishRepository.list();
      setWishes(items);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Unable to load wishes right now."
      );
    } finally {
      setLoaded(true);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWishes(false);
  }, [loadWishes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWishInput({ name, message });
    setErrors(validation);
    if (validation.name || validation.message) {
      onWishError(validation.name || validation.message || "Please check your wish.");
      return;
    }

    setSubmitting(true);
    onInteractionSound?.();

    try {
      const created = await wishRepository.create({ name, message });
      setWishes((prev) => [created, ...prev]);
      setName("");
      setMessage("");
      setErrors({});
      setLoadError(null);
      setJustSubmittedId(created.id);
      onWishSuccess("Your wish is now live on the shared wall!");
      window.setTimeout(() => setJustSubmittedId(null), 1800);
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
    try {
      const updated = await wishRepository.toggleHeart(id);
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
      onWishSuccess("Wish removed from the wall.");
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
      className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#060A15] via-[#090F20] to-[#060A15] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(18,59,50,0.22),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(104,27,43,0.18),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-gold-shadow font-script text-[clamp(1.8rem,3.4vw,2.5rem)] leading-tight text-[#FFE29A]">
            Leave A Star Behind
          </p>
          <h2 className="text-safe-shadow mt-2 font-serif text-[clamp(1.95rem,4.2vw,3.15rem)] font-medium leading-[1.12] tracking-tight text-[#F8FAFC]">
            Christmas Wish Wall
          </h2>
          <p className="mt-4 text-[clamp(0.92rem,1.4vw,1.02rem)] leading-relaxed text-[#D8E0EE]">
            Write a hope, a thank-you note, or a quiet blessing. Every wish is
            saved to our live shared wall for everyone who visits.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Wish Form */}
          <motion.form
            onSubmit={handleSubmit}
            noValidate
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            className="rounded-3xl border border-[#F5C76B]/30 bg-[#080E1E]/92 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8 lg:col-span-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-medium text-[#F8FAFC]">
                Hang Your Wish
              </h3>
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
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="e.g., Clara"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "wish-name-error" : undefined}
                  className={cn(
                    "mt-2 w-full rounded-xl border bg-[#050814] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                    errors.name ? "border-[#FCA5A5]" : "border-white/20"
                  )}
                />
                {errors.name && (
                  <p id="wish-name-error" className="mt-1.5 text-xs font-medium text-[#FECACA]">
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
                      remaining < 24 ? "font-semibold text-[#FFE094]" : "text-[#CBD5E1]"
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
                  aria-describedby={errors.message ? "wish-message-error" : undefined}
                  className={cn(
                    "mt-2 w-full resize-none rounded-xl border bg-[#050814] px-4 py-3 text-sm leading-relaxed text-[#F8FAFC] placeholder:text-[#94A3B8] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                    errors.message ? "border-[#FCA5A5]" : "border-white/20"
                  )}
                />
                {errors.message && (
                  <p id="wish-message-error" className="mt-1.5 text-xs font-medium text-[#FECACA]">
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
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Sending to the stars...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Post Christmas Wish
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-[#CBD5E1]">
                Public shared wall · Visible to everyone visiting this page
              </p>
            </div>
          </motion.form>

          {/* Wish Cards Area */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2E8F0]">
                {loadError
                  ? "Could not reach Wish Wall"
                  : wishes.length === 0
                  ? "Awaiting the first star"
                  : `${wishes.length} ${wishes.length === 1 ? "Wish" : "Wishes"} Shimmering`}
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

            {!loaded ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[0, 1].map((n) => (
                  <div
                    key={n}
                    className="h-40 animate-pulse rounded-2xl border border-white/14 bg-[#0B1122]"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-[#FCA5A5]/35 bg-[#1B0D12]/80 px-6 py-10 text-center">
                <AlertCircle className="h-8 w-8 text-[#FECACA]" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-[#FFE4E6]">{loadError}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-5"
                  onClick={() => loadWishes(true)}
                >
                  Try Again
                </Button>
              </div>
            ) : wishes.length === 0 ? (
              <div className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#F5C76B]/38 bg-[#080E1E]/88 px-6 py-12 text-center backdrop-blur-md">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F5C76B]/45 bg-[#F5C76B]/14 text-[#FFE094] shadow-[0_0_32px_rgba(245,199,107,0.18)]">
                  <Stars className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-serif text-[clamp(1.35rem,3vw,1.65rem)] font-medium text-[#F8FAFC]">
                  The Sky Is Waiting For Your Wish
                </h3>
                <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#D5DCE8]">
                  Be the first to hang a golden wish on the shared wall. Everyone
                  who visits will see it glowing right here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AnimatePresence initial={false}>
                  {wishes.map((wish) => (
                    <motion.article
                      key={wish.id}
                      layout
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.35, ease: LUXE_EASE }}
                      className={cn(
                        "relative flex flex-col justify-between rounded-2xl border bg-gradient-to-br p-5 transition-shadow",
                        TONE_STYLES[wish.tone],
                        justSubmittedId === wish.id &&
                          "ring-2 ring-[#F5C76B] shadow-[0_0_30px_rgba(245,199,107,0.28)]"
                      )}
                    >
                      <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[#F8FAFC]">
                        &ldquo;{wish.message}&rdquo;
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/14 pt-3.5">
                        <div className="min-w-0">
                          <p className="break-words font-serif text-sm font-medium text-[#FFE094]">
                            {wish.name}
                          </p>
                          <p className="text-xs text-[#CBD5E1]">
                            {formatRelativeDate(wish.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleHeart(wish.id)}
                            aria-label={wish.heartedByMe ? "Unlike wish" : "Heart wish"}
                            aria-pressed={Boolean(wish.heartedByMe)}
                            className={cn(
                              "inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]",
                              wish.heartedByMe
                                ? "border-[#FCA5A5]/60 bg-[#991B1B]/65 text-white"
                                : "border-white/20 bg-white/[0.06] text-[#E2E8F0] hover:border-[#F5C76B]/55 hover:text-[#FFE8B0]"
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
                              onClick={() => handleRemove(wish.id)}
                              aria-label={`Remove wish from ${wish.name}`}
                              className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/[0.05] text-[#E2E8F0] transition-colors hover:border-[#FCA5A5]/65 hover:text-[#FECACA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.article>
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
