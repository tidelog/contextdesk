import { z } from "zod";

const titleSchema = z
  .string()
  .trim()
  .min(1, "Enter a meeting title.")
  .max(200, "Title must be no more than 200 characters.");

const rawNotesSchema = z
  .string()
  .trim()
  .min(1, "Add meeting notes.")
  .max(100_000, "Meeting notes must be no more than 100,000 characters.");

export const createMeetingSchema = z.object({
  title: titleSchema,
  rawNotes: rawNotesSchema,
});

const meetingIdSchema = z
  .string()
  .trim()
  .min(1, "Meeting identifier is required.");

export const updateMeetingSchema = z.object({
  meetingId: meetingIdSchema,
  title: titleSchema,
  rawNotes: rawNotesSchema,
});


const summarySchema = z
  .string()
  .trim()
  .max(20_000, "Summary must be no more than 20,000 characters.");

const editableContentSchema = z
  .string()
  .trim()
  .max(100_000, "Structured document must be no more than 100,000 characters.");

export const updateMeetingDocumentSchema = z.object({
  meetingId: meetingIdSchema,
  summary: summarySchema,
  editableContent: editableContentSchema,
});

export const deleteMeetingSchema = z.object({
  meetingId: meetingIdSchema,
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;
export type DeleteMeetingInput = z.infer<typeof deleteMeetingSchema>;
export type UpdateMeetingDocumentInput = z.infer<
  typeof updateMeetingDocumentSchema
>;
