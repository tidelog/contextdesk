"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createMeetingSchema } from "@/features/meetings/schemas/meeting";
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
