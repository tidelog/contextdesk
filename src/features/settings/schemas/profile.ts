import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Display name is required.")
    .max(100, "Display name must contain at most 100 characters."),
});

export type UpdateProfileInput = z.infer<
  typeof updateProfileSchema
>;
