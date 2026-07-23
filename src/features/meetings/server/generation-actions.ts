"use server";

import { revalidatePath } from "next/cache";

import { generateMeetingStructureSchema } from "@/features/meetings/schemas/generation";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import {
  buildEditableMeetingDocument,
  type StructuredMeetingOutput,
} from "@/lib/ai/meeting-output";
import { generateStructuredMeeting } from "@/lib/ai/meeting-generator";
import { db } from "@/lib/db";

export type GenerateMeetingStructureActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export const initialGenerateMeetingStructureActionState:
  GenerateMeetingStructureActionState = {
    status: "idle",
  };

function getSafeGenerationErrorCode(error: unknown): string {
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

  if (error.name === "SyntaxError" || error.name === "ZodError") {
    return "INVALID_PROVIDER_OUTPUT";
  }

  return "PROVIDER_ERROR";
}

function getUserFacingGenerationError(errorCode: string): string {
  switch (errorCode) {
    case "API_KEY_NOT_CONFIGURED":
    case "MODEL_NOT_CONFIGURED":
      return "AI generation is not configured for this environment.";
    case "INVALID_PROVIDER_OUTPUT":
    case "EMPTY_PROVIDER_OUTPUT":
      return "The AI response could not be validated. Try again.";
    default:
      return "Meeting generation failed. Try again later.";
  }
}

function parseDueDate(value: string | null): Date | null {
  if (!value) {
    return null;
  }

  return new Date(`${value}T00:00:00.000Z`);
}

async function persistGeneratedMeeting(
  meetingId: string,
  userId: string,
  generationId: string,
  generated: {
    output: StructuredMeetingOutput;
    model: string;
    providerRequestId: string;
    inputTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
  },
  latencyMs: number,
): Promise<void> {
  await db.$transaction(async (transaction) => {
    await transaction.meetingContent.update({
      where: {
        meetingId,
      },
      data: {
        summary: generated.output.summary,
        editableContent: buildEditableMeetingDocument(
          generated.output,
        ),
      },
    });

    if (generated.output.actionItems.length > 0) {
      await transaction.actionItem.createMany({
        data: generated.output.actionItems.map((item, position) => ({
          meetingId,
          title: item.description,
          assignee: item.owner,
          dueDate: parseDueDate(item.dueDate),
          position,
        })),
      });
    }

    if (generated.output.decisions.length > 0) {
      await transaction.decision.createMany({
        data: generated.output.decisions.map((content, position) => ({
          meetingId,
          content,
          position,
        })),
      });
    }

    if (generated.output.unresolvedQuestions.length > 0) {
      await transaction.question.createMany({
        data: generated.output.unresolvedQuestions.map(
          (content, position) => ({
            meetingId,
            content,
            position,
          }),
        ),
      });
    }

    await transaction.meeting.updateMany({
      where: {
        id: meetingId,
        userId,
      },
      data: {
        status: "READY",
      },
    });

    await transaction.aiGeneration.update({
      where: {
        id: generationId,
      },
      data: {
        model: generated.model,
        status: "SUCCEEDED",
        latencyMs,
        inputTokens: generated.inputTokens,
        outputTokens: generated.outputTokens,
        totalTokens: generated.totalTokens,
        providerRequestId: generated.providerRequestId,
      },
    });
  });
}

export async function generateMeetingStructureAction(
  _previousState: GenerateMeetingStructureActionState,
  formData: FormData,
): Promise<GenerateMeetingStructureActionState> {
  const parsed = generateMeetingStructureSchema.safeParse({
    meetingId: formData.get("meetingId"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Meeting identifier is invalid.",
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
      status: true,
      content: {
        select: {
          rawNotes: true,
          summary: true,
          editableContent: true,
        },
      },
      _count: {
        select: {
          actionItems: true,
          decisions: true,
          questions: true,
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

  const rawNotes = meeting.content?.rawNotes.trim() ?? "";

  if (!rawNotes) {
    return {
      status: "error",
      message: "Add source notes before generating a meeting record.",
    };
  }

  const hasStructuredContent =
    Boolean(meeting.content?.summary.trim()) ||
    Boolean(meeting.content?.editableContent.trim()) ||
    meeting._count.actionItems > 0 ||
    meeting._count.decisions > 0 ||
    meeting._count.questions > 0;

  if (hasStructuredContent) {
    return {
      status: "error",
      message:
        "This meeting already contains structured content. Regeneration will be added separately to protect existing edits.",
    };
  }

  if (meeting.status === "PROCESSING") {
    return {
      status: "error",
      message: "This meeting is already being processed.",
    };
  }

  const configuredModel =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "openai"
      ? process.env.OPENAI_MODEL?.trim() || "unconfigured"
      : "contextdesk-mock-v1";

  const generation = await db.$transaction(async (transaction) => {
    await transaction.meeting.update({
      where: {
        id: meeting.id,
      },
      data: {
        status: "PROCESSING",
      },
    });

    return transaction.aiGeneration.create({
      data: {
        meetingId: meeting.id,
        userId: authenticatedUserId,
        model: configuredModel,
        type: "MEETING_STRUCTURE",
        status: "PENDING",
      },
      select: {
        id: true,
      },
    });
  });

  const startedAt = Date.now();

  try {
    const generated = await generateStructuredMeeting(
      rawNotes,
      authenticatedUserId,
      meeting.id,
    );

    await persistGeneratedMeeting(
      meeting.id,
      authenticatedUserId,
      generation.id,
      generated,
      Date.now() - startedAt,
    );

    revalidatePath("/dashboard");
    revalidatePath(`/meetings/${meeting.id}`);

    return {
      status: "success",
      message: "Meeting record generated.",
    };
  } catch (error) {
    const errorCode = getSafeGenerationErrorCode(error);

    await db.$transaction([
      db.meeting.updateMany({
        where: {
          id: meeting.id,
          userId: authenticatedUserId,
        },
        data: {
          status: "DRAFT",
        },
      }),
      db.aiGeneration.update({
        where: {
          id: generation.id,
        },
        data: {
          status: "FAILED",
          latencyMs: Date.now() - startedAt,
          errorCode,
        },
      }),
    ]);

    revalidatePath("/dashboard");
    revalidatePath(`/meetings/${meeting.id}`);

    return {
      status: "error",
      message: getUserFacingGenerationError(errorCode),
    };
  }
}
