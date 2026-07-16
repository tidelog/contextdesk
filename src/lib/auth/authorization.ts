import { ApplicationError } from "@/lib/http/errors";

type SessionLike = {
  user?: {
    id?: string | null;
  } | null;
} | null;

export function requireAuthenticatedUserId(
  session: SessionLike,
): string {
  const userId = session?.user?.id?.trim();

  if (!userId) {
    throw new ApplicationError(
      "UNAUTHENTICATED",
      "Authentication is required.",
    );
  }

  return userId;
}
