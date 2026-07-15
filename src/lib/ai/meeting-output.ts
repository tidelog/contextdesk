import { z } from "zod";

const nonEmptyTextSchema = z.string().trim().min(1);

export const actionItemSchema = z.object({
  description: nonEmptyTextSchema,
  owner: z.string().trim().min(1).nullable(),
  dueDate: z.string().date().nullable(),
});

export const structuredMeetingOutputSchema = z.object({
  summary: nonEmptyTextSchema,
  decisions: z.array(nonEmptyTextSchema),
  actionItems: z.array(actionItemSchema),
  unresolvedQuestions: z.array(nonEmptyTextSchema),
});

export type StructuredMeetingOutput = z.infer<
  typeof structuredMeetingOutputSchema
>;
