"use server";

import { revalidatePath } from "next/cache";

import { updateProfileSchema } from "@/features/settings/schemas/profile";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/lib/db";

export type UpdateProfileActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    name?: string[];
  };
};

export async function updateProfileAction(
  _previousState: UpdateProfileActionState,
  formData: FormData,
): Promise<UpdateProfileActionState> {
  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted field and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const authenticatedUserId = await getAuthenticatedUserId();

  const updated = await db.user.updateMany({
    where: {
      id: authenticatedUserId,
    },
    data: {
      name: parsed.data.name,
    },
  });

  if (updated.count !== 1) {
    return {
      status: "error",
      message: "Your account could not be updated.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/settings");

  return {
    status: "success",
    message: "Profile updated.",
  };
}
