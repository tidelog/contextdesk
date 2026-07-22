import { z } from "zod";

const identifierSchema = z
  .string()
  .trim()
  .min(1, "Identifier is required.");

export const createDecisionSchema = z.object({
  meetingId: identifierSchema,
  content: z
    .string()
    .trim()
    .min(1, "Enter a decision.")
    .max(10_000, "Decision must be no more than 10,000 characters."),
});

export const deleteDecisionSchema = z.object({
  meetingId: identifierSchema,
  decisionId: identifierSchema,
});

export type CreateDecisionInput = z.infer<
  typeof createDecisionSchema
>;

export type DeleteDecisionInput = z.infer<
  typeof deleteDecisionSchema
>;
