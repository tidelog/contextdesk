import "server-only";

import { auth } from "@/auth";
import { requireAuthenticatedUserId } from "@/lib/auth/authorization";

export async function getAuthenticatedUserId(): Promise<string> {
  const session = await auth();

  return requireAuthenticatedUserId(session);
}
