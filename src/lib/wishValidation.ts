export const WISH_NAME_MAX = 40;
export const WISH_MESSAGE_MAX = 240;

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
    errors.message =
      "Write a little Christmas wish before hanging it on the wall.";
  } else if (trimmedMessage.length < 6) {
    errors.message = "Tell us a tiny bit more — at least 6 characters.";
  } else if (trimmedMessage.length > WISH_MESSAGE_MAX) {
    errors.message = `Wish must be ${WISH_MESSAGE_MAX} characters or fewer.`;
  }

  return errors;
}

export const WISH_PROMPTS: string[] = [
  "Wishing everyone gentle mornings, warm laughter, and brave new beginnings.",
  "May my family stay healthy, close, and surrounded by peace all year long.",
  "Here is to quiet snow, honest friendships, and dreams finding their doorway.",
];
