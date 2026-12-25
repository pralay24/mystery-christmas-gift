import type { WishItem } from "@/types";

export const WISH_STORAGE_KEY = "mystery-christmas-gift:wishes:v1";
export const WISH_NAME_MAX = 40;
export const WISH_MESSAGE_MAX = 240;

const TONES: WishItem["tone"][] = ["gold", "ruby", "emerald", "midnight"];

export interface CreateWishInput {
  name: string;
  message: string;
}

export interface WishValidationError {
  name?: string;
  message?: string;
}

export function validateWishInput(input: CreateWishInput): WishValidationError {
  const errors: WishValidationError = {};
  const trimmedName = input.name.trim();
  const trimmedMessage = input.message.trim();

  if (!trimmedName) {
    errors.name = "Please share your name or a festive nickname.";
  } else if (trimmedName.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (trimmedName.length > WISH_NAME_MAX) {
    errors.name = `Name must be ${WISH_NAME_MAX} characters or fewer.`;
  }

  if (!trimmedMessage) {
    errors.message = "Write a little Christmas wish before hanging it on the wall.";
  } else if (trimmedMessage.length < 6) {
    errors.message = "Tell us a tiny bit more — at least 6 characters.";
  } else if (trimmedMessage.length > WISH_MESSAGE_MAX) {
    errors.message = `Wish must be ${WISH_MESSAGE_MAX} characters or fewer.`;
  }

  return errors;
}

function readRawWishes(): WishItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WishItem =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.message === "string" &&
        typeof item.createdAt === "string"
    );
  } catch {
    return [];
  }
}

function writeRawWishes(wishes: WishItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // Storage quota or privacy mode; handled gracefully
  }
}

/**
 * Modular wish repository backed by localStorage.
 * Swap these async functions with API/DB calls later without touching UI components.
 */
export const wishRepository = {
  async list(): Promise<WishItem[]> {
    return readRawWishes();
  },

  async create(input: CreateWishInput): Promise<WishItem> {
    const errors = validateWishInput(input);
    if (errors.name || errors.message) {
      throw new Error(errors.name || errors.message || "Invalid wish");
    }

    const existing = readRawWishes();
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const nextWish: WishItem = {
      id,
      name: input.name.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      hearts: 0,
      heartedByMe: false,
      tone: TONES[existing.length % TONES.length],
    };

    const updated = [nextWish, ...existing];
    writeRawWishes(updated);
    return nextWish;
  },

  async toggleHeart(id: string): Promise<WishItem[]> {
    const updated = readRawWishes().map((wish) => {
      if (wish.id !== id) return wish;
      const nextHearted = !wish.heartedByMe;
      return {
        ...wish,
        heartedByMe: nextHearted,
        hearts: Math.max(0, (wish.hearts || 0) + (nextHearted ? 1 : -1)),
      };
    });
    writeRawWishes(updated);
    return updated;
  },

  async remove(id: string): Promise<WishItem[]> {
    const updated = readRawWishes().filter((wish) => wish.id !== id);
    writeRawWishes(updated);
    return updated;
  },
};

export const WISH_PROMPTS: string[] = [
  "Wishing everyone gentle mornings, warm laughter, and brave new beginnings.",
  "May my family stay healthy, close, and surrounded by peace all year long.",
  "Here is to quiet snow, honest friendships, and dreams finding their doorway.",
];
