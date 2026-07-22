"use server";

import { revalidatePath } from "next/cache";

import {
  createDecisionSchema,
  deleteDecisionSchema,
} from "@/features/meetings/schemas/decision";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type CreateDecisionActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    content?: string[];
  };
};

export const initialCreateDecisionActionState:
  CreateDecisionActionState = {
    status: "idle",
  };

export async function createDecisionAction(
  _previousState: CreateDecisionActionState,
  formData: FormData,
): Promise<CreateDecisionActionState> {
  const parsed = createDecisionSchema.safeParse({
    meetingId: formData.get("meetingId"),
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted field and try again.",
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

    const lastDecision = await transaction.decision.findFirst({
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

    await transaction.decision.create({
      data: {
        meetingId: meeting.id,
        content: parsed.data.content,
        position: (lastDecision?.position ?? -1) + 1,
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
    message: "Decision added.",
  };
}

export async function deleteDecisionAction(
  formData: FormData,
): Promise<void> {
  const parsed = deleteDecisionSchema.safeParse({
    meetingId: formData.get("meetingId"),
    decisionId: formData.get("decisionId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.decision.deleteMany({
    where: {
      id: parsed.data.decisionId,
      meetingId: parsed.data.meetingId,
      meeting: {
        userId: authenticatedUserId,
      },
    },
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}
