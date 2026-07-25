"use server";

import { revalidatePath } from "next/cache";

import { meetingShareMutationSchema } from "@/features/meetings/schemas/sharing";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  createShareToken,
  hashShareToken,
} from "@/lib/security/share-token";

export type CreateMeetingShareLinkActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  token?: string;
};

export async function createMeetingShareLinkAction(
  _previousState: CreateMeetingShareLinkActionState,
  formData: FormData,
): Promise<CreateMeetingShareLinkActionState> {
  const parsed = meetingShareMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Meeting identifier is invalid.",
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();
  const token = createShareToken();
  const tokenHash = hashShareToken(token);

  const created = await db.$transaction(async (transaction) => {
    const meeting = await transaction.meeting.findFirst({
      where: {
        id: parsed.data.meetingId,
        userId: authenticatedUserId,
      },
      select: {
        id: true,
      },
    });

    if (!meeting) {
      return false;
    }

    await transaction.shareLink.updateMany({
      where: {
        meetingId: meeting.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    await transaction.shareLink.create({
      data: {
        meetingId: meeting.id,
        tokenHash,
      },
    });

    return true;
  });

  if (!created) {
    return {
      status: "error",
      message: "Meeting not found.",
    };
  }

  revalidatePath(`/meetings/${parsed.data.meetingId}`);

  return {
    status: "success",
    message:
      "Public link created. Copy it now because ContextDesk stores only its secure hash.",
    token,
  };
}

export async function revokeMeetingShareLinkAction(
  formData: FormData,
): Promise<void> {
  const parsed = meetingShareMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.shareLink.updateMany({
    where: {
      meetingId: parsed.data.meetingId,
      revokedAt: null,
      meeting: {
        userId: authenticatedUserId,
      },
    },
    data: {
      revokedAt: new Date(),
    },
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}
