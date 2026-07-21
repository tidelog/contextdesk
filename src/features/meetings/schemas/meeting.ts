import { z } from "zod";

export const createMeetingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter a meeting title.")
    .max(200, "Title must be no more than 200 characters."),
  rawNotes: z
    .string()
    .trim()
    .min(1, "Add meeting notes.")
    .max(100_000, "Meeting notes must be no more than 100,000 characters."),
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
