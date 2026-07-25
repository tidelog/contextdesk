import { z } from "zod";

export const meetingShareMutationSchema = z.object({
  meetingId: z
    .string()
    .trim()
    .min(1, "Meeting identifier is required."),
});
