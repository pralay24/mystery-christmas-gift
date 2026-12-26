import type { WishItem } from "@/types";
import { FEATURED_WISHES } from "@/data/featuredWishes";
import {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  WISH_PROMPTS,
  validateWishInput,
  type CreateWishInput,
  type WishValidationError,
} from "./wishValidation";

export {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  WISH_PROMPTS,
  validateWishInput,
  type CreateWishInput,
  type WishValidationError,
};

const HEARTED_KEY = "mystery-christmas-gift:hearted:v1";
const TOKENS_KEY = "mystery-christmas-gift:wish-tokens:v1";
const LOCAL_WISHES_KEY = "mystery-christmas-gift:local-wishes:v1";
const TONES: WishItem["tone"][] = ["gold", "ruby", "emerald", "midnight"];

function readHeartedSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(HEARTED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((v) => typeof v === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writeHeartedSet(set: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HEARTED_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore quota errors
  }
}

function readTokenMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeTokenMap(map: Record<string, string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

function readLocalWishes(): WishItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_WISHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WishItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocalWishes(items: WishItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

function decorate(wish: WishItem): WishItem {
  const hearted = readHeartedSet();
  const tokens = readTokenMap();
  const isLocal = wish.id.startsWith("local-");
  return {
    ...wish,
    heartedByMe: hearted.has(wish.id),
    canDelete: isLocal || Boolean(tokens[wish.id]),
  };
}

export function getFeaturedWishes(): WishItem[] {
  const hearted = readHeartedSet();
  return FEATURED_WISHES.map((wish) => {
    const liked = hearted.has(wish.id);
    return {
      ...wish,
      hearts: wish.hearts + (liked ? 1 : 0),
      heartedByMe: liked,
      canDelete: false,
    };
  });
}

export interface WishListResult {
  wishes: WishItem[];
  mode: "live" | "offline";
}

/**
 * Shared wish repository backed by Next.js API routes + Neon Postgres.
 * Gracefully falls back to browser localStorage when the database is unreachable
 * so new ornament wish cards can still be added and previewed.
 */
export const wishRepository = {
  async list(): Promise<WishListResult> {
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Database unavailable");
      }
      const data = (await res.json()) as { wishes: WishItem[] };
      return {
        wishes: (data.wishes || []).map(decorate),
        mode: "live",
      };
    } catch {
      const locals = readLocalWishes().map(decorate);
      return {
        wishes: [...locals, ...getFeaturedWishes()],
        mode: "offline",
      };
    }
  },

  async create(
    input: CreateWishInput,
    preferOffline = false
  ): Promise<{ wish: WishItem; mode: "live" | "offline" }> {
    const errors = validateWishInput(input);
    if (errors.name || errors.message) {
      throw new Error(errors.name || errors.message || "Invalid wish");
    }

    if (!preferOffline) {
      try {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: input.name.trim(),
            message: input.message.trim(),
          }),
        });

        const data = (await res.json().catch(() => null)) as {
          wish?: WishItem;
          deleteToken?: string;
          error?: string;
        } | null;

        if (res.status === 400) {
          throw new Error(data?.error || "Please check your wish.");
        }

        if (res.ok && data?.wish) {
          if (data.deleteToken) {
            const tokens = readTokenMap();
            tokens[data.wish.id] = data.deleteToken;
            writeTokenMap(tokens);
          }
          return { wish: decorate(data.wish), mode: "live" };
        }
      } catch (err) {
        if (err instanceof Error && err.message !== "Failed to fetch" && !err.message.includes("save")) {
          // Validation error (400) should surface directly rather than silently falling back
          if (err.message.includes("characters") || err.message.includes("share your name") || err.message.includes("Check your wish") || err.message.includes("little Christmas wish")) {
            throw err;
          }
        }
      }
    }

    const locals = readLocalWishes();
    const newWish: WishItem = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: input.name.trim(),
      message: input.message.trim(),
      tone: TONES[(locals.length + FEATURED_WISHES.length) % TONES.length],
      hearts: 0,
      createdAt: new Date().toISOString(),
    };
    writeLocalWishes([newWish, ...locals]);
    return { wish: decorate(newWish), mode: "offline" };
  },

  async toggleHeart(
    id: string,
    currentHearts: number
  ): Promise<{ id: string; hearts: number; heartedByMe: boolean }> {
    const hearted = readHeartedSet();
    const currentlyHearted = hearted.has(id);

    // Sample & offline wishes toggle instantaneously in browser storage
    if (id.startsWith("featured-") || id.startsWith("local-")) {
      const nextLiked = !currentlyHearted;
      const nextHearts = Math.max(0, currentHearts + (nextLiked ? 1 : -1));
      if (nextLiked) hearted.add(id);
      else hearted.delete(id);
      writeHeartedSet(hearted);

      if (id.startsWith("local-")) {
        const updatedLocals = readLocalWishes().map((w) =>
          w.id === id ? { ...w, hearts: nextHearts } : w
        );
        writeLocalWishes(updatedLocals);
      }

      return { id, hearts: nextHearts, heartedByMe: nextLiked };
    }

    const action = currentlyHearted ? "unlike" : "like";

    const res = await fetch(`/api/wishes/${encodeURIComponent(id)}/heart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });

    const data = (await res.json().catch(() => null)) as {
      id?: string;
      hearts?: number;
      error?: string;
    } | null;

    if (!res.ok || typeof data?.hearts !== "number") {
      throw new Error(data?.error || "Unable to update heart count.");
    }

    if (currentlyHearted) hearted.delete(id);
    else hearted.add(id);
    writeHeartedSet(hearted);

    return {
      id,
      hearts: data.hearts,
      heartedByMe: !currentlyHearted,
    };
  },

  async remove(id: string): Promise<void> {
    if (id.startsWith("local-")) {
      const locals = readLocalWishes().filter((w) => w.id !== id);
      writeLocalWishes(locals);
      const hearted = readHeartedSet();
      if (hearted.delete(id)) writeHeartedSet(hearted);
      return;
    }

    const tokens = readTokenMap();
    const token = tokens[id];
    if (!token) {
      throw new Error("You can only delete wishes posted from this browser.");
    }

    const res = await fetch(`/api/wishes/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-delete-token": token },
    });

    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    if (!res.ok) {
      throw new Error(data?.error || "Unable to delete wish.");
    }

    delete tokens[id];
    writeTokenMap(tokens);
  },
};
