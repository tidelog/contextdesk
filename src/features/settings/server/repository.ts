import "server-only";

import { db } from "@/lib/db";

export async function findAccountSettingsForUser(
  userId: string,
) {
  return db.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          meetings: true,
        },
      },
    },
  });
}

export async function findWorkspaceIdentityForUser(
  userId: string,
) {
  return db.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      name: true,
      email: true,
    },
  });
}
