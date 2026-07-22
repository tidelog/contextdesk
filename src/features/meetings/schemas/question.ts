import { z } from "zod";

const identifierSchema = z
  .string()
  .trim()
  .min(1, "Identifier is required.");

export const createQuestionSchema = z.object({
  meetingId: identifierSchema,
  content: z
    .string()
    .trim()
    .min(1, "Enter a question.")
    .max(10_000, "Question must be no more than 10,000 characters."),
});

export const questionMutationSchema = z.object({
  meetingId: identifierSchema,
  questionId: identifierSchema,
});

export type CreateQuestionInput = z.infer<
  typeof createQuestionSchema
>;

export type QuestionMutationInput = z.infer<
  typeof questionMutationSchema
>;
