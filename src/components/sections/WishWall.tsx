"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Loader2, Send, Sparkles, Stars, Trash2 } from "lucide-react";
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
  gold: "from-[#F5C76B]/14 to-transparent border-[#F5C76B]/28",
  ruby: "from-[#C62828]/16 to-transparent border-[#E57373]/24",
  emerald: "from-[#123B32]/40 to-transparent border-[#6EE0B2]/22",
  midnight: "from-[#1E3A6D]/30 to-transparent border-[#9CC4FF]/22",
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
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<WishValidationError>({});
  const [submitting, setSubmitting] = useState(false);
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    wishRepository.list().then((items) => {
      if (!active) return;
      setWishes(items);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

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

    // Gentle sparkle dispatch feel
    await new Promise((r) => window.setTimeout(r, 420));

    try {
      const created = await wishRepository.create({ name, message });
      setWishes((prev) => [created, ...prev]);
      setName("");
      setMessage("");
      setErrors({});
      setJustSubmittedId(created.id);
      onWishSuccess("Your wish is now glowing on the wall.");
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
    const next = await wishRepository.toggleHeart(id);
    setWishes(next);
  };

  const handleRemove = async (id: string) => {
    onInteractionSound?.();
    const next = await wishRepository.remove(id);
    setWishes(next);
    onWishSuccess("Wish removed from the wall.");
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
      className="relative overflow-hidden border-t border-white/[0.06] bg-gradient-to-b from-[#060A15] via-[#090F20] to-[#060A15] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(18,59,50,0.22),transparent_70%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(104,27,43,0.18),transparent_70%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-script text-3xl text-[#F5C76B] sm:text-4xl">
            Leave A Star Behind
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#F8FAFC] sm:text-5xl">
            Christmas Wish Wall
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A9B2C3] sm:text-base">
            Write a hope, a thank-you note, or a quiet blessing. Your wishes
            stay saved in this browser for your return beneath the snow.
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
            className="rounded-3xl border border-[#F5C76B]/22 bg-white/[0.04] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-medium text-[#F8FAFC]">
                Hang Your Wish
              </h3>
              <button
                type="button"
                onClick={handleInspire}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F5C76B]/30 bg-[#F5C76B]/10 px-3 py-1.5 text-[11px] font-medium text-[#FFE6A8] transition-colors hover:bg-[#F5C76B]/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Inspire me
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="wish-name"
                    className="text-xs font-medium uppercase tracking-[0.12em] text-[#CBD5E1]"
                  >
                    Your Name
                  </label>
                  <span className="text-[11px] text-[#A9B2C3]">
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
                    "mt-2 w-full rounded-xl border bg-[#060B18]/80 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                    errors.name ? "border-[#F87171]/70" : "border-white/14"
                  )}
                />
                {errors.name && (
                  <p id="wish-name-error" className="mt-1.5 text-xs text-[#FCA5A5]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="wish-message"
                    className="text-xs font-medium uppercase tracking-[0.12em] text-[#CBD5E1]"
                  >
                    Your Christmas Wish
                  </label>
                  <span
                    className={cn(
                      "text-[11px]",
                      remaining < 24 ? "text-[#F5C76B]" : "text-[#A9B2C3]"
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
                    "mt-2 w-full resize-none rounded-xl border bg-[#060B18]/80 px-4 py-3 text-sm leading-relaxed text-[#F8FAFC] placeholder:text-[#64748B] transition-colors focus:border-[#F5C76B] focus:outline-none focus:ring-1 focus:ring-[#F5C76B]",
                    errors.message ? "border-[#F87171]/70" : "border-white/14"
                  )}
                />
                {errors.message && (
                  <p id="wish-message-error" className="mt-1.5 text-xs text-[#FCA5A5]">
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

              <p className="text-center text-[11px] text-[#8E99AD]">
                Saved locally on your device · No sign-in required
              </p>
            </div>
          </motion.form>

          {/* Wish Cards Area */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between px-1">
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#CBD5E1]">
                {wishes.length === 0
                  ? "Awaiting the first star"
                  : `${wishes.length} ${wishes.length === 1 ? "Wish" : "Wishes"} Shimmering`}
              </span>
            </div>

            {!loaded ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[0, 1].map((n) => (
                  <div
                    key={n}
                    className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
                  />
                ))}
              </div>
            ) : wishes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#F5C76B]/28 bg-white/[0.025] px-6 py-12 text-center backdrop-blur-md"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F5C76B]/35 bg-[#F5C76B]/10 text-[#F5C76B] shadow-[0_0_32px_rgba(245,199,107,0.18)]">
                  <Stars className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium text-[#F8FAFC]">
                  The Sky Is Waiting For Your Wish
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#A9B2C3]">
                  Be the first to hang a golden wish on the wall. Every memory
                  you leave glows right here whenever you come back.
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AnimatePresence initial={false}>
                  {wishes.map((wish) => (
                    <motion.article
                      key={wish.id}
                      layout
                      initial={{ opacity: 0, y: 18, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.45, ease: LUXE_EASE }}
                      className={cn(
                        "relative flex flex-col justify-between rounded-2xl border bg-gradient-to-br p-5 backdrop-blur-xl transition-shadow",
                        TONE_STYLES[wish.tone],
                        justSubmittedId === wish.id &&
                          "ring-1 ring-[#F5C76B] shadow-[0_0_30px_rgba(245,199,107,0.28)]"
                      )}
                    >
                      <p className="text-sm leading-relaxed text-[#F1F5F9]">
                        &ldquo;{wish.message}&rdquo;
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                        <div className="min-w-0">
                          <p className="truncate font-serif text-sm font-medium text-[#F5C76B]">
                            {wish.name}
                          </p>
                          <p className="text-[11px] text-[#94A3B8]">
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
                              "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]",
                              wish.heartedByMe
                                ? "border-[#E57373]/50 bg-[#C62828]/25 text-[#FECACA]"
                                : "border-white/12 bg-white/[0.04] text-[#CBD5E1] hover:border-[#F5C76B]/40 hover:text-[#FFE8B0]"
                            )}
                          >
                            <Heart
                              className={cn(
                                "h-3 w-3",
                                wish.heartedByMe && "fill-current"
                              )}
                              aria-hidden="true"
                            />
                            <span>{wish.hearts}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemove(wish.id)}
                            aria-label={`Remove wish from ${wish.name}`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#94A3B8] transition-colors hover:border-[#F87171]/50 hover:text-[#FCA5A5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C76B]"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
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
