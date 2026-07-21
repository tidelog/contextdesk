"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createMeetingSchema,
  deleteMeetingSchema,
  updateMeetingDocumentSchema,
  updateMeetingSchema,
} from "@/features/meetings/schemas/meeting";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type CreateMeetingActionState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: {
    title?: string[];
    rawNotes?: string[];
  };
};

export const initialCreateMeetingActionState: CreateMeetingActionState = {
  status: "idle",
};

export async function createMeetingAction(
  _previousState: CreateMeetingActionState,
  formData: FormData,
): Promise<CreateMeetingActionState> {
  const parsed = createMeetingSchema.safeParse({
    title: formData.get("title"),
    rawNotes: formData.get("rawNotes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  const meeting = await db.meeting.create({
    data: {
      userId: authenticatedUserId,
      title: parsed.data.title,
      content: {
        create: {
          rawNotes: parsed.data.rawNotes,
        },
      },
    },
    select: {
      id: true,
    },
  });

  revalidatePath("/dashboard");
  redirect(`/meetings/${meeting.id}`);
}

export type UpdateMeetingActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    title?: string[];
    rawNotes?: string[];
  };
};

export const initialUpdateMeetingActionState: UpdateMeetingActionState = {
  status: "idle",
};

export async function updateMeetingAction(
  _previousState: UpdateMeetingActionState,
  formData: FormData,
): Promise<UpdateMeetingActionState> {
  const parsed = updateMeetingSchema.safeParse({
    meetingId: formData.get("meetingId"),
    title: formData.get("title"),
    rawNotes: formData.get("rawNotes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  const updated = await db.$transaction(async (transaction) => {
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

    await transaction.meeting.update({
      where: {
        id: meeting.id,
      },
      data: {
        title: parsed.data.title,
        content: {
          upsert: {
            create: {
              rawNotes: parsed.data.rawNotes,
            },
            update: {
              rawNotes: parsed.data.rawNotes,
            },
          },
        },
      },
    });

    return true;
  });

  if (!updated) {
    return {
      status: "error",
      message: "Meeting not found.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/meetings/${parsed.data.meetingId}`);

  return {
    status: "success",
    message: "Meeting saved.",
  };
}


export type UpdateMeetingDocumentActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    meetingId?: string[];
    summary?: string[];
    editableContent?: string[];
  };
};

export const initialUpdateMeetingDocumentActionState:
  UpdateMeetingDocumentActionState = {
    status: "idle",
  };

export async function updateMeetingDocumentAction(
  _previousState: UpdateMeetingDocumentActionState,
  formData: FormData,
): Promise<UpdateMeetingDocumentActionState> {
  const parsed = updateMeetingDocumentSchema.safeParse({
    meetingId: formData.get("meetingId"),
    summary: formData.get("summary"),
    editableContent: formData.get("editableContent"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  const updated = await db.$transaction(async (transaction) => {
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

    await transaction.meetingContent.upsert({
      where: {
        meetingId: meeting.id,
      },
      create: {
        meetingId: meeting.id,
        rawNotes: "",
        summary: parsed.data.summary,
        editableContent: parsed.data.editableContent,
      },
      update: {
        summary: parsed.data.summary,
        editableContent: parsed.data.editableContent,
      },
    });

    return true;
  });

  if (!updated) {
    return {
      status: "error",
      message: "Meeting not found.",
    };
  }

  revalidatePath(`/meetings/${parsed.data.meetingId}`);

  return {
    status: "success",
    message: "Meeting document saved.",
  };
}

export type DeleteMeetingActionState = {
  status: "idle" | "error";
  message?: string;
};

export const initialDeleteMeetingActionState: DeleteMeetingActionState = {
  status: "idle",
};

export async function deleteMeetingAction(
  _previousState: DeleteMeetingActionState,
  formData: FormData,
): Promise<DeleteMeetingActionState> {
  const parsed = deleteMeetingSchema.safeParse({
    meetingId: formData.get("meetingId"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Meeting identifier is invalid.",
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  const result = await db.meeting.deleteMany({
    where: {
      id: parsed.data.meetingId,
      userId: authenticatedUserId,
    },
  });

  if (result.count !== 1) {
    return {
      status: "error",
      message: "Meeting not found.",
    };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
