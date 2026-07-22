"use server";

import { revalidatePath } from "next/cache";

import {
  createQuestionSchema,
  questionMutationSchema,
} from "@/features/meetings/schemas/question";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type CreateQuestionActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    content?: string[];
  };
};

export const initialCreateQuestionActionState:
  CreateQuestionActionState = {
    status: "idle",
  };

export async function createQuestionAction(
  _previousState: CreateQuestionActionState,
  formData: FormData,
): Promise<CreateQuestionActionState> {
  const parsed = createQuestionSchema.safeParse({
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

    const lastQuestion = await transaction.question.findFirst({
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

    await transaction.question.create({
      data: {
        meetingId: meeting.id,
        content: parsed.data.content,
        position: (lastQuestion?.position ?? -1) + 1,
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
    message: "Question added.",
  };
}

export async function toggleQuestionResolvedAction(
  formData: FormData,
): Promise<void> {
  const parsed = questionMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
    questionId: formData.get("questionId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.$transaction(async (transaction) => {
    const question = await transaction.question.findFirst({
      where: {
        id: parsed.data.questionId,
        meetingId: parsed.data.meetingId,
        meeting: {
          userId: authenticatedUserId,
        },
      },
      select: {
        id: true,
        isResolved: true,
      },
    });

    if (!question) {
      return;
    }

    await transaction.question.update({
      where: {
        id: question.id,
      },
      data: {
        isResolved: !question.isResolved,
      },
    });
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}

export async function deleteQuestionAction(
  formData: FormData,
): Promise<void> {
  const parsed = questionMutationSchema.safeParse({
    meetingId: formData.get("meetingId"),
    questionId: formData.get("questionId"),
  });

  if (!parsed.success) {
    return;
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  await db.question.deleteMany({
    where: {
      id: parsed.data.questionId,
      meetingId: parsed.data.meetingId,
      meeting: {
        userId: authenticatedUserId,
      },
    },
  });

  revalidatePath(`/meetings/${parsed.data.meetingId}`);
}
