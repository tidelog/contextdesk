import { z } from "zod";

export const meetingIdSchema = z.string().cuid();

export const meetingNotesSchema = z.object({
  title: z.string().trim().min(1).max(200),
  notes: z.string().trim().min(1).max(50_000),
});

export const shareTokenSchema = z
  .string()
  .min(32)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

export type MeetingNotesInput = z.infer<typeof meetingNotesSchema>;
