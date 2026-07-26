import "server-only";

import { db } from "@/lib/db";

export async function listMeetingsForUser(
  userId: string,
  searchQuery = "",
) {
  const normalizedQuery = searchQuery.trim();

  return db.meeting.findMany({
    where: {
      userId,
      ...(normalizedQuery
        ? {
            OR: [
              {
                title: {
                  contains: normalizedQuery,
                  mode: "insensitive",
                },
              },
              {
                content: {
                  is: {
                    rawNotes: {
                      contains: normalizedQuery,
                      mode: "insensitive",
                    },
                  },
                },
              },
            ],
          }
        : {}),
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
      shareLinks: {
        where: {
          revokedAt: null,
          OR: [
            {
              expiresAt: null,
            },
            {
              expiresAt: {
                gt: new Date(),
              },
            },
          ],
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          id: true,
          createdAt: true,
          expiresAt: true,
        },
      },
    },
  });
}

export async function findPublicMeetingByShareToken(
  token: string,
) {
  const { hashShareToken } = await import(
    "@/lib/security/share-token"
  );

  const tokenHash = hashShareToken(token);
  const now = new Date();

  return db.$transaction(async (transaction) => {
    const shareLink = await transaction.shareLink.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
        OR: [
          {
            expiresAt: null,
          },
          {
            expiresAt: {
              gt: now,
            },
          },
        ],
      },
      select: {
        id: true,
        meeting: {
          select: {
            id: true,
            title: true,
            occurredAt: true,
            updatedAt: true,
            content: {
              select: {
                summary: true,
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
          },
        },
      },
    });

    if (!shareLink) {
      return null;
    }

    await transaction.shareLink.update({
      where: {
        id: shareLink.id,
      },
      data: {
        lastAccessedAt: now,
      },
    });

    return shareLink.meeting;
  });
}
