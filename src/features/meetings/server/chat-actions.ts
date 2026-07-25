"use server";

import { revalidatePath } from "next/cache";

import { sendMeetingChatMessageSchema } from "@/features/meetings/schemas/chat";
import { generateMeetingChatAnswer } from "@/lib/ai/meeting-chat";
import { buildMeetingChatContext } from "@/lib/ai/meeting-chat-context";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type SendMeetingChatMessageActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    content?: string[];
  };
};

function getConfiguredModel(): string {
  return process.env.AI_PROVIDER?.trim().toLowerCase() === "openai"
    ? process.env.OPENAI_MODEL?.trim() || "unconfigured"
    : "contextdesk-mock-chat-v1";
}

function getSafeChatErrorCode(error: unknown): string {
  if (!(error instanceof Error)) {
    return "UNKNOWN_ERROR";
  }

  if (error.message === "OPENAI_API_KEY_NOT_CONFIGURED") {
    return "API_KEY_NOT_CONFIGURED";
  }

  if (error.message === "OPENAI_MODEL_NOT_CONFIGURED") {
    return "MODEL_NOT_CONFIGURED";
  }

  if (error.message === "OPENAI_EMPTY_OUTPUT") {
    return "EMPTY_PROVIDER_OUTPUT";
  }

  return "PROVIDER_ERROR";
}

function getUserFacingChatError(errorCode: string): string {
  switch (errorCode) {
    case "API_KEY_NOT_CONFIGURED":
    case "MODEL_NOT_CONFIGURED":
      return "Meeting chat is not configured for this environment.";
    case "EMPTY_PROVIDER_OUTPUT":
      return "The AI returned an empty answer. Try again.";
    default:
      return "The meeting question could not be answered. Try again later.";
  }
}

export async function sendMeetingChatMessageAction(
  _previousState: SendMeetingChatMessageActionState,
  formData: FormData,
): Promise<SendMeetingChatMessageActionState> {
  const parsed = sendMeetingChatMessageSchema.safeParse({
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

  const meeting = await db.meeting.findFirst({
    where: {
      id: parsed.data.meetingId,
      userId: authenticatedUserId,
    },
    select: {
      id: true,
      title: true,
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
          title: true,
          description: true,
          status: true,
          assignee: true,
          dueDate: true,
        },
      },
      decisions: {
        orderBy: {
          position: "asc",
        },
        select: {
          content: true,
        },
      },
      questions: {
        orderBy: {
          position: "asc",
        },
        select: {
          content: true,
          isResolved: true,
        },
      },
    },
  });

  if (!meeting) {
    return {
      status: "error",
      message: "Meeting not found.",
    };
  }

  const prepared = await db.$transaction(async (transaction) => {
    await transaction.chatMessage.create({
      data: {
        meetingId: meeting.id,
        userId: authenticatedUserId,
        role: "USER",
        content: parsed.data.content,
      },
    });

    return transaction.aiGeneration.create({
      data: {
        meetingId: meeting.id,
        userId: authenticatedUserId,
        model: getConfiguredModel(),
        type: "MEETING_CHAT",
        status: "PENDING",
      },
      select: {
        id: true,
      },
    });
  });

  const startedAt = Date.now();

  try {
    const generated = await generateMeetingChatAnswer(
      buildMeetingChatContext(meeting),
      parsed.data.content,
      authenticatedUserId,
      meeting.id,
    );

    await db.$transaction([
      db.chatMessage.create({
        data: {
          meetingId: meeting.id,
          userId: authenticatedUserId,
          role: "ASSISTANT",
          content: generated.answer,
        },
      }),
      db.aiGeneration.update({
        where: {
          id: prepared.id,
        },
        data: {
          model: generated.model,
          status: "SUCCEEDED",
          latencyMs: Date.now() - startedAt,
          inputTokens: generated.inputTokens,
          outputTokens: generated.outputTokens,
          totalTokens: generated.totalTokens,
          providerRequestId: generated.providerRequestId,
        },
      }),
    ]);

    revalidatePath(`/meetings/${meeting.id}`);

    return {
      status: "success",
      message: "Answer added to the meeting conversation.",
    };
  } catch (error) {
    const errorCode = getSafeChatErrorCode(error);

    await db.aiGeneration.update({
      where: {
        id: prepared.id,
      },
      data: {
        status: "FAILED",
        latencyMs: Date.now() - startedAt,
        errorCode,
      },
    });

    revalidatePath(`/meetings/${meeting.id}`);

    return {
      status: "error",
      message: getUserFacingChatError(errorCode),
    };
  }
}
