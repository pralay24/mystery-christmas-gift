import type { WishItem } from "@/types";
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

function decorate(wish: WishItem): WishItem {
  const hearted = readHeartedSet();
  const tokens = readTokenMap();
  return {
    ...wish,
    heartedByMe: hearted.has(wish.id),
    canDelete: Boolean(tokens[wish.id]),
  };
}

/**
 * Shared wish repository backed by Next.js API routes + Neon Postgres.
 * Tracks only personal heart toggles and author delete tokens locally.
 */
export const wishRepository = {
  async list(): Promise<WishItem[]> {
    const res = await fetch("/api/wishes", { cache: "no-store" });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(data?.error || "Unable to load wishes.");
    }
    const data = (await res.json()) as { wishes: WishItem[] };
    return (data.wishes || []).map(decorate);
  },

  async create(input: CreateWishInput): Promise<WishItem> {
    const errors = validateWishInput(input);
    if (errors.name || errors.message) {
      throw new Error(errors.name || errors.message || "Invalid wish");
    }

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

    if (!res.ok || !data?.wish) {
      throw new Error(data?.error || "Could not save your wish.");
    }

    if (data.deleteToken) {
      const tokens = readTokenMap();
      tokens[data.wish.id] = data.deleteToken;
      writeTokenMap(tokens);
    }

    return decorate(data.wish);
  },

  async toggleHeart(id: string): Promise<{ id: string; hearts: number; heartedByMe: boolean }> {
    const hearted = readHeartedSet();
    const currentlyHearted = hearted.has(id);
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
