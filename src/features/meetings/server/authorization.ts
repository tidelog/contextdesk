import "server-only";

import { db } from "@/lib/db";
import { ApplicationError } from "@/lib/http/errors";

export async function requireOwnedMeeting(
  meetingId: string,
  authenticatedUserId: string,
) {
  const meeting = await db.meeting.findFirst({
    where: {
      id: meetingId,
      userId: authenticatedUserId,
    },
  });

  if (!meeting) {
    throw new ApplicationError(
      "NOT_FOUND",
      "Meeting not found.",
    );
  }

  return meeting;
}
