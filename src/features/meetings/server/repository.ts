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

export async function findMeetingForUser(
  meetingId: string,
  userId: string,
) {
  return db.meeting.findFirst({
    where: {
      id: meetingId,
      userId,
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
          summary: true,
          editableContent: true,
        },
      },
      actionItems: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          assignee: true,
          dueDate: true,
          position: true,
        },
      },
      decisions: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          content: true,
          position: true,
        },
      },
      questions: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          content: true,
          isResolved: true,
          position: true,
        },
      },
      chatMessages: {
        orderBy: {
          createdAt: "asc",
        },
        take: 100,
        select: {
          id: true,
          role: true,
          content: true,
          createdAt: true,
        },
      },
    },
  });
}
