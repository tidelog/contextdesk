import "server-only";

import { db } from "@/lib/db";

export async function listMeetingsForUser(userId: string) {
  return db.meeting.findMany({
    where: {
      userId,
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      title: true,
      status: true,
      occurredAt: true,
      createdAt: true,
      updatedAt: true,
      content: {
        select: {
          rawNotes: true,
        },
      },
    },
  });
}
