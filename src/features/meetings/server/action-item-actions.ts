"use server";

import { revalidatePath } from "next/cache";

import {
  actionItemMutationSchema,
  createActionItemSchema,
} from "@/features/meetings/schemas/action-item";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type CreateActionItemActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    title?: string[];
    assignee?: string[];
  };
};

export const initialCreateActionItemActionState:
  CreateActionItemActionState = {
    status: "idle",
  };

export async function createActionItemAction(
  _previousState: CreateActionItemActionState,
  formData: FormData,
): Promise<CreateActionItemActionState> {
  const parsed = createActionItemSchema.safeParse({
    meetingId: formData.get("meetingId"),
    title: formData.get("title"),
    assignee: formData.get("assignee"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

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

    const lastItem = await transaction.actionItem.findFirst({
      where: {
        meetingId: meeting.id,
      },
      orderBy: {
        position: "desc",
      },
      select: {
        position: true,
      },
    });

    await transaction.actionItem.create({
      data: {
        meetingId: meeting.id,
        title: parsed.data.title,
        assignee: parsed.data.assignee || null,
        position: (lastItem?.position ?? -1) + 1,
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
    message: "Action item added.",
  };
}

export async function toggleActionItemAction(
  formData: FormData,
): Promise<void> {
  const parsed = actionItemMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
    actionItemId: formData.get("actionItemId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.$transaction(async (transaction) => {
    const actionItem = await transaction.actionItem.findFirst({
      where: {
        id: parsed.data.actionItemId,
        meetingId: parsed.data.meetingId,
        meeting: {
          userId: authenticatedUserId,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!actionItem) {
      return;
    }

    await transaction.actionItem.update({
      where: {
        id: actionItem.id,
      },
      data: {
        status: actionItem.status === "DONE" ? "TODO" : "DONE",
      },
    });
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}

export async function deleteActionItemAction(
  formData: FormData,
): Promise<void> {
  const parsed = actionItemMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
    actionItemId: formData.get("actionItemId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.actionItem.deleteMany({
    where: {
      id: parsed.data.actionItemId,
      meetingId: parsed.data.meetingId,
      meeting: {
        userId: authenticatedUserId,
      },
    },
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}
